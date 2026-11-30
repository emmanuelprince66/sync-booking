import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Link2, Mail, MessageSquare, Search, Target, Trophy, Users } from 'lucide-react'
import { useReferralParticipants, useReferralProgramme } from '@/api/referrals'
import { Button } from '@/components/ui/Button'
import { DateRangeFilter, type DateRange } from '@/components/ui/DateRangeFilter'
import { BackLink, EmptyState, ErrorState, PageTitle } from '@/components/ui/misc'
import { Skeleton } from '@/components/ui/Skeleton'
import { useDebounce } from '@/hooks/useDebounce'
import { useFormatMoney } from '@/hooks/useFormatMoney'
import { usePermissions } from '@/hooks/usePermissions'
import { toIsoDate } from '@/lib/dates'
import { paths } from '@/routes/paths'
import { AddParticipantModal } from './components/AddParticipantModal'
import { ParticipantCard } from './components/ParticipantCard'
import { ProgrammeFormModal } from './components/ProgrammeFormModal'
import { capUsage, shortDate } from './components/shared'

function MetricTile({ label, value, icon: Icon, tone }: { label: string; value: string; icon: typeof Users; tone: string }) {
  return <div className="rounded-xl border border-[#E2EAE5] bg-white p-4">
    <span className="grid h-9 w-9 place-items-center rounded-lg" style={{ backgroundColor: `${tone}16`, color: tone }}><Icon size={17}/></span>
    <p className="mt-3 break-words text-lg font-black text-[#173A2E]">{value}</p>
    <p className="mt-0.5 text-[11px] font-semibold text-[#75857D]">{label}</p>
  </div>
}

export default function ReferralProgrammePage() {
  const { programmeId = '' } = useParams()
  const navigate = useNavigate()
  const money = useFormatMoney()
  const { canManageReferrals } = usePermissions()
  const programme = useReferralProgramme(programmeId)
  const [searchInput, setSearchInput] = useState('')
  const [range, setRange] = useState<DateRange>()
  const [showSettings, setShowSettings] = useState(false)
  const [adding, setAdding] = useState(false)
  const search = useDebounce(searchInput.trim(), 400)
  const participants = useReferralParticipants(programmeId, search, {
    startDate: range?.from ? toIsoDate(range.from) : '',
    endDate: range?.from ? toIsoDate(range.to ?? range.from) : '',
  })
  const p = programme.data
  const { cap, pct, label } = p ? capUsage(p) : { cap: 0, pct: 0, label: '' }
  const participantList = participants.data ?? []
  const back = () => navigate(paths.referrals)

  if (programme.isLoading) return <div className="mx-auto max-w-[1192px] space-y-5 p-5 md:p-8">
    <BackLink label="Affiliate & Referral" onClick={back}/>
    <Skeleton className="h-52 rounded-2xl"/>
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 4 }, (_, index) => <Skeleton key={index} className="h-24 rounded-xl"/>)}</div>
  </div>

  if (programme.isError) return <div className="mx-auto max-w-[1192px] space-y-5 p-5 md:p-8"><BackLink label="Affiliate & Referral" onClick={back}/><ErrorState title="We couldn’t load this referral programme" onRetry={() => { void programme.refetch() }}/></div>
  if (!p?.id) return <div className="mx-auto max-w-[1192px] space-y-5 p-5 md:p-8"><BackLink label="Affiliate & Referral" onClick={back}/><div className="rounded-2xl border border-dashed border-[#C9D8CF] bg-white"><EmptyState title="Programme not found" text="It may have been removed or the link is out of date." action={<Button variant="outline" onClick={back}>Back to programmes</Button>}/></div></div>

  return <div className="mx-auto max-w-[1192px] p-5 md:p-8">
    <BackLink label="Affiliate & Referral" onClick={back} className="mb-4"/>
    <PageTitle title={p.name} subtitle={`Referral programme · Created ${shortDate(p.createdAt) ?? '—'}`} actions={<>
      <span className={`inline-flex h-10 items-center rounded-xl px-3 text-xs font-extrabold ${p.active ? 'bg-[#E2F7E9] text-[#24764F]' : 'bg-[#F1F3F1] text-[#71867C]'}`}>{p.active ? 'Active' : 'Paused'}</span>
      {canManageReferrals && <Button variant="outline" onClick={() => setShowSettings(true)} icon="settings">Programme settings</Button>}
    </>}/>

    <section className="rounded-2xl bg-[#173A2E] p-5 text-white sm:p-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MetricTile label="Participants" value={p.participants.toLocaleString()} icon={Users} tone="#24764F"/>
        <MetricTile label="Referrals" value={p.referrals.toLocaleString()} icon={Link2} tone="#3B6FB6"/>
        <MetricTile label="Total paid" value={money(p.totalPaid)} icon={Trophy} tone="#C77918"/>
        <MetricTile label={`Reward cap · ${pct}% used`} value={p.rewardCap ? `${label} / ${cap}` : label} icon={Target} tone="#6655BD"/>
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-4">
        <div className="flex flex-wrap gap-6">
          <div><p className="text-[10px] font-extrabold uppercase tracking-wider text-[#D8FF72]">Reward rate</p><p className="mt-1 text-2xl font-black">{p.rewardPercentage}%</p><p className="text-[10px] text-white/55">of referred customer spend</p></div>
          <div className="flex items-end gap-2 pb-1 text-[11px] text-white/70">{p.notifySms && <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1"><MessageSquare size={12}/>SMS</span>}{p.notifyEmail && <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1"><Mail size={12}/>Email</span>}</div>
        </div>
        <div className="min-w-[180px] flex-1 sm:max-w-xs">
          <div className="flex justify-between gap-2 text-[10px]"><span className="text-white/60">Reward cap usage · {label}</span><b className="text-[#D8FF72]">{pct}%</b></div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-[#D8FF72]" style={{ width: `${pct}%` }}/></div>
        </div>
      </div>
    </section>

    <section className="mt-7">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div><h2 className="text-lg font-black text-[#173A2E]">Participants</h2><p className="mt-0.5 text-xs font-semibold text-[#71867C]">Customers enrolled in this referral programme.</p></div>
        {canManageReferrals && <Button onClick={() => setAdding(true)} icon="plus">Add participant</Button>}
      </div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <DateRangeFilter value={range} onChange={setRange} placeholder="Joined any time" className="w-full sm:w-56"/>
        <label className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-xl border border-border bg-white px-3 focus-within:border-[#329661]">
          <Search size={16} className="shrink-0 text-[#82988E]"/>
          <input value={searchInput} onChange={event => setSearchInput(event.target.value)} placeholder="Search name or referral code" aria-label="Search participants" className="w-full min-w-0 bg-transparent text-sm outline-none"/>
        </label>
      </div>

      {participants.isError ? <ErrorState title="We couldn’t load participants" onRetry={() => { void participants.refetch() }}/>
        : participants.isLoading ? <div className="space-y-3">{Array.from({ length: 3 }, (_, index) => <Skeleton key={index} className="h-28 rounded-2xl"/>)}</div>
          : participantList.length === 0 ? <div className="rounded-2xl border border-dashed border-[#C9D8CF] bg-white">
            <EmptyState icon={<Users size={20}/>} title={search ? 'No participants match' : 'No participants yet'} text={search ? 'Try another search or clear the filters.' : 'Enrol an existing customer to create their referral link.'}
              action={canManageReferrals && !search ? <Button onClick={() => setAdding(true)} icon="plus">Add participant</Button> : undefined}/>
          </div>
            : <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">{participantList.map(person => <ParticipantCard key={person.id} participant={person}/>)}</div>}
    </section>

    {showSettings && <ProgrammeFormModal programme={p} onClose={() => setShowSettings(false)}/>}
    {adding && <AddParticipantModal programmeId={p.id} onClose={() => setAdding(false)}/>}
  </div>
}
