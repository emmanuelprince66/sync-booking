import type { ReferralProgramme } from '@/api/referrals'

export const shortDate = (iso: string) => {
  if (!iso) return null
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? null : date.toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })
}

export const capUsage = (programme: ReferralProgramme) => {
  const used = Number(programme.capProgress.split('/')[0] ?? 0) || 0
  const cap = programme.rewardCap || 0
  return { cap, pct: cap > 0 ? Math.min(100, Math.round((used / cap) * 100)) : 0, label: programme.capProgress || `${used}/${cap}` }
}
