import { Link } from 'react-router'
import { ArrowRight, Mail, MessageSquare } from 'lucide-react'
import type { ReferralProgramme } from '@/api/referrals'
import { useFormatMoney } from '@/hooks/useFormatMoney'
import { referralProgrammePath } from '@/routes/paths'
import { capUsage, shortDate } from './shared'

export function ProgrammeCard({ programme }: { programme: ReferralProgramme }) {
  const money = useFormatMoney()
  const { cap, pct, label } = capUsage(programme)

  return <article className="min-w-0 rounded-2xl bg-[#173A2E] p-5 text-white shadow-[0_8px_28px_rgba(18,52,39,.08)] sm:p-6">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="truncate text-base font-black">{programme.name}</h2>
        <p className="mt-1 text-[11px] text-[#D8FF72]">Created {shortDate(programme.createdAt) ?? '—'}</p>
      </div>
      <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-extrabold ${programme.active ? 'bg-[#D8FF72] text-[#173A2E]' : 'bg-white/10 text-white/65'}`}>{programme.active ? 'Active' : 'Paused'}</span>
    </div>

    <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
      <div className="flex gap-8">
        <div><p className="text-[10px] font-extrabold uppercase tracking-wider text-[#D8FF72]">Reward rate</p><p className="mt-1 text-2xl font-black">{programme.rewardPercentage}%</p></div>
        <div><p className="text-[10px] font-extrabold uppercase tracking-wider text-[#D8FF72]">Reward cap</p><p className="mt-1 text-2xl font-black">{cap.toLocaleString()}</p></div>
      </div>
      <div className="flex gap-2 text-white/60">
        {programme.notifySms && <span title="SMS notifications on"><MessageSquare size={15}/></span>}
        {programme.notifyEmail && <span title="Email notifications on"><Mail size={15}/></span>}
      </div>
    </div>

    <div className="mt-5">
      <div className="flex items-center justify-between gap-2 text-[10px]"><span className="truncate text-white/60">Cap usage · {label} rewards</span><b className="text-[#D8FF72]">{pct}%</b></div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-[#D8FF72]" style={{ width: `${pct}%` }}/></div>
    </div>

    <div className="mt-5 grid grid-cols-3 gap-2">
      {[
        { label: 'Participants', value: programme.participants.toLocaleString() },
        { label: 'Referrals', value: programme.referrals.toLocaleString() },
        { label: 'Paid out', value: money(programme.totalPaid) },
      ].map(stat => <div key={stat.label} className="min-w-0 rounded-xl bg-white/[0.08] px-2 py-3 text-center"><p className="truncate text-sm font-black">{stat.value}</p><p className="mt-1 truncate text-[10px] text-white/55">{stat.label}</p></div>)}
    </div>

    <Link to={referralProgrammePath(programme.id)} className="mt-5 flex h-11 items-center justify-center gap-2 rounded-xl bg-[#D8FF72] text-xs font-extrabold text-[#173A2E] transition hover:bg-[#E4FF9A]">Manage programme <ArrowRight size={15}/></Link>
  </article>
}
