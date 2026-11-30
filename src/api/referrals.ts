import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiRequest, mockDelay } from '@/lib/api-client'
import { useBusinessScope, requireBusinessId } from './business'
import { asRecord, isLive, listFrom, num, str } from './http'

export const referralKeys = { all: ['referrals'] as const }

export type ReferralDateRange = { startDate?: string; endDate?: string }
export type ReferralProgramme = {
  id: string
  name: string
  rewardPercentage: number
  rewardCap: number
  notifySms: boolean
  notifyEmail: boolean
  active: boolean
  participants: number
  referrals: number
  totalPaid: number
  capProgress: string
  createdAt: string
}
export type ReferralOverview = { programmes: number; participants: number; referrals: number; paidOut: number; conversion: string }
export type ReferralParticipant = { id: string; code: string; name: string; initials: string; phone: string; link: string; referrals: number; paid: number; earned: number; createdAt: string }
export type ProgrammeInput = { name: string; rewardPercentage: string; rewardCap: string; notifySms: boolean; notifyEmail: boolean; active?: boolean }

const useBusiness = () => {
  const { scope, enabled } = useBusinessScope()
  return { businessId: isLive() ? scope : '', scope, enabled }
}

const queryString = (values: Record<string, string>) => {
  const params = new URLSearchParams()
  Object.entries(values).forEach(([key, value]) => { if (value) params.set(key, value) })
  const query = params.toString()
  return query ? `?${query}` : ''
}

const programmePath = 'referral/customer-programmes/'
const unwrap = (value: unknown) => {
  const record = asRecord(value)
  return asRecord(record.data ?? value)
}

const mapProgramme = (value: unknown): ReferralProgramme => {
  const programme = asRecord(value)
  return {
    id: str(programme.id),
    name: str(programme.name),
    rewardPercentage: num(programme.reward_percentage),
    rewardCap: num(programme.reward_cap),
    notifySms: programme.notify_sms !== false,
    notifyEmail: programme.notify_email === true,
    active: programme.is_active !== false,
    participants: num(programme.participants_count),
    referrals: num(programme.referrals_count),
    totalPaid: num(programme.total_paid),
    capProgress: str(programme.cap_progress),
    createdAt: str(programme.created_at),
  }
}

const mapParticipant = (value: unknown): ReferralParticipant => {
  const participant = asRecord(value)
  const name = str(participant.customer_name)
  return {
    id: str(participant.id),
    code: str(participant.code),
    name,
    initials: str(participant.initials) || name.split(/\s+/).filter(Boolean).map(part => part[0]).join('').slice(0, 2).toUpperCase(),
    phone: str(participant.phone),
    link: str(participant.referral_link),
    referrals: num(participant.referrals_count),
    paid: num(participant.paid_count),
    earned: num(participant.total_earned),
    createdAt: str(participant.created_at),
  }
}

const dateMatches = (date: string, range: ReferralDateRange) => {
  const day = date.slice(0, 10)
  return (!range.startDate || day >= range.startDate) && (!range.endDate || day <= range.endDate)
}

let mockProgrammes: ReferralProgramme[] = [
  { id: 'mock-referral-1', name: 'Bring a Friend', rewardPercentage: 5, rewardCap: 50, notifySms: true, notifyEmail: false, active: true, participants: 18, referrals: 32, totalPaid: 275000, capProgress: '7/50', createdAt: '2026-01-15T10:00:00Z' },
  { id: 'mock-referral-2', name: 'Studio Advocates', rewardPercentage: 8, rewardCap: 25, notifySms: false, notifyEmail: true, active: false, participants: 9, referrals: 14, totalPaid: 94000, capProgress: '5/25', createdAt: '2026-03-02T10:00:00Z' },
]
const mockParticipants: Record<string, ReferralParticipant[]> = {
  'mock-referral-1': [
    { id: 'mock-participant-1', code: 'JUNO-4K8P', name: 'Ada Okafor', initials: 'AO', phone: '0802 400 1294', link: '', referrals: 6, paid: 4, earned: 54000, createdAt: '2026-02-01T10:00:00Z' },
    { id: 'mock-participant-2', code: 'JUNO-9R2Q', name: 'Tomi Bello', initials: 'TB', phone: '0803 100 4286', link: '', referrals: 3, paid: 2, earned: 26000, createdAt: '2026-04-10T10:00:00Z' },
  ],
}

const getProgrammes = async (businessId: string, range: ReferralDateRange) => {
  if (!isLive()) return mockDelay(mockProgrammes.filter(programme => dateMatches(programme.createdAt, range)))
  const params = queryString({ business_id: businessId, start_date: range.startDate ?? '', end_date: range.endDate ?? '' })
  const response = await apiRequest<unknown>(`${programmePath}${params}`)
  return listFrom(response, ['results.data', 'data.results.data', 'results', 'data']).map(mapProgramme)
}

export const useReferralProgrammes = (range: ReferralDateRange = {}) => {
  const { businessId, scope, enabled } = useBusiness()
  return useQuery({
    queryKey: [...referralKeys.all, 'programmes', scope, range.startDate ?? '', range.endDate ?? ''],
    queryFn: () => getProgrammes(businessId, range),
    enabled,
    placeholderData: keepPreviousData,
  })
}

export const useReferralProgramme = (id: string | undefined) => {
  const { enabled } = useBusiness()
  return useQuery({
    queryKey: [...referralKeys.all, 'programme', id],
    queryFn: async () => {
      if (!isLive()) return mockDelay(mockProgrammes.find(programme => programme.id === id) ?? null)
      return mapProgramme(unwrap(await apiRequest<unknown>(`${programmePath}${id}/`)))
    },
    enabled: enabled && Boolean(id),
  })
}

export const useReferralOverview = () => {
  const { businessId, scope, enabled } = useBusiness()
  return useQuery({
    queryKey: [...referralKeys.all, 'overview', scope],
    queryFn: async (): Promise<ReferralOverview> => {
      if (!isLive()) {
        const participants = mockProgrammes.reduce((total, programme) => total + programme.participants, 0)
        const referrals = mockProgrammes.reduce((total, programme) => total + programme.referrals, 0)
        const paidOut = mockProgrammes.reduce((total, programme) => total + programme.totalPaid, 0)
        return mockDelay({ programmes: mockProgrammes.length, participants, referrals, paidOut, conversion: '18%' })
      }
      const params = queryString({ business_id: businessId })
      const overview = unwrap(await apiRequest<unknown>(`${programmePath}overview/${params}`))
      return {
        programmes: num(overview.total_programmes),
        participants: num(overview.total_participants),
        referrals: num(overview.total_referrals),
        paidOut: num(overview.total_paid_out),
        conversion: str(overview.conversion_rate_formatted) || `${num(overview.conversion_rate).toFixed(0)}%`,
      }
    },
    enabled,
  })
}

export const useReferralParticipants = (programmeId: string | undefined, search: string, range: ReferralDateRange = {}) => {
  const { enabled } = useBusiness()
  return useQuery({
    queryKey: [...referralKeys.all, 'participants', programmeId, search, range.startDate ?? '', range.endDate ?? ''],
    queryFn: async () => {
      if (!isLive()) {
        const term = search.trim().toLowerCase()
        return mockDelay((mockParticipants[programmeId ?? ''] ?? []).filter(participant =>
          (!term || [participant.name, participant.phone, participant.code].some(value => value.toLowerCase().includes(term))) &&
          dateMatches(participant.createdAt, range),
        ))
      }
      const params = queryString({ search: search.trim(), start_date: range.startDate ?? '', end_date: range.endDate ?? '' })
      const response = await apiRequest<unknown>(`${programmePath}${programmeId}/participants/${params}`)
      return listFrom(response, ['results.data', 'data.results.data', 'results', 'data']).map(mapParticipant)
    },
    enabled: enabled && Boolean(programmeId),
    placeholderData: keepPreviousData,
  })
}

const programmeBody = (input: ProgrammeInput) => ({
  name: input.name.trim(),
  reward_percentage: Number(input.rewardPercentage).toFixed(2),
  reward_cap: Number(input.rewardCap),
  notify_sms: input.notifySms,
  notify_email: input.notifyEmail,
  ...(input.active === undefined ? {} : { is_active: input.active }),
})

const saveMockProgramme = (id: string | undefined, input: ProgrammeInput) => {
  const existing = id ? mockProgrammes.find(programme => programme.id === id) : undefined
  if (existing) {
    mockProgrammes = mockProgrammes.map(programme => programme.id === id ? {
      ...programme,
      name: input.name.trim(),
      rewardPercentage: Number(input.rewardPercentage),
      rewardCap: Number(input.rewardCap),
      notifySms: input.notifySms,
      notifyEmail: input.notifyEmail,
      active: input.active ?? programme.active,
    } : programme)
    return mockDelay(null)
  }
  const created: ReferralProgramme = {
    id: `mock-referral-${Date.now()}`,
    name: input.name.trim(),
    rewardPercentage: Number(input.rewardPercentage),
    rewardCap: Number(input.rewardCap),
    notifySms: input.notifySms,
    notifyEmail: input.notifyEmail,
    active: true,
    participants: 0,
    referrals: 0,
    totalPaid: 0,
    capProgress: `0/${Number(input.rewardCap)}`,
    createdAt: new Date().toISOString(),
  }
  mockProgrammes = [created, ...mockProgrammes]
  return mockDelay(null)
}

const useInvalidateReferrals = () => {
  const client = useQueryClient()
  return () => client.invalidateQueries({ queryKey: referralKeys.all })
}

export const useSaveReferralProgramme = () => {
  const invalidate = useInvalidateReferrals()
  return useMutation({
    mutationFn: ({ id, input }: { id?: string; input: ProgrammeInput }) => {
      if (!isLive()) return saveMockProgramme(id, input)
      return id
        ? apiRequest<unknown>(`${programmePath}${id}/`, { method: 'PATCH', body: programmeBody(input) })
        : apiRequest<unknown>(`${programmePath}${queryString({ business_id: requireBusinessId() })}`, { method: 'POST', body: programmeBody(input) })
    },
    onSuccess: invalidate,
  })
}

export const useSetReferralProgrammeActive = () => {
  const invalidate = useInvalidateReferrals()
  return useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) => {
      if (!isLive()) {
        mockProgrammes = mockProgrammes.map(programme => programme.id === id ? { ...programme, active } : programme)
        return mockDelay(null)
      }
      return apiRequest<unknown>(`${programmePath}${id}/`, { method: 'PATCH', body: { is_active: active } })
    },
    onSuccess: invalidate,
  })
}

export const useAddReferralParticipant = () => {
  const invalidate = useInvalidateReferrals()
  return useMutation({
    mutationFn: ({ programmeId, name, phone, email }: { programmeId: string; name: string; phone: string; email: string }) => {
      if (!isLive()) {
        const participant: ReferralParticipant = {
          id: `mock-participant-${Date.now()}`,
          code: `JUNO-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
          name: name.trim(),
          initials: name.trim().split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase(),
          phone: phone.trim(),
          link: '',
          referrals: 0,
          paid: 0,
          earned: 0,
          createdAt: new Date().toISOString(),
        }
        mockParticipants[programmeId] = [participant, ...(mockParticipants[programmeId] ?? [])]
        mockProgrammes = mockProgrammes.map(programme => programme.id === programmeId ? { ...programme, participants: programme.participants + 1 } : programme)
        return mockDelay(participant)
      }
      return apiRequest<unknown>(`${programmePath}${programmeId}/participants/`, { method: 'POST', body: { name: name.trim(), phone: phone.trim(), email: email.trim() || null } })
    },
    onSuccess: invalidate,
  })
}
