import { useState } from 'react'
import { BadgeCheck, Check, Copy, Link2, Medal } from 'lucide-react'
import type { ReferralParticipant } from '@/api/referrals'
import { useFormatMoney } from '@/hooks/useFormatMoney'
import { useClipboard } from '@/hooks/useClipboard'
import { initials } from '@/lib/format'
import { shortDate } from './shared'

export function ParticipantCard({ participant }: { participant: ReferralParticipant }) {
  const money = useFormatMoney()
  const { copy, copied } = useClipboard()
  const [expanded, setExpanded] = useState(false)
  const added = shortDate(participant.createdAt)

  return <article className="min-w-0 rounded-2xl border border-[#E2EAE5] bg-white p-4 shadow-[0_8px_28px_rgba(18,52,39,.025)]">
    <div className="flex min-w-0 items-start gap-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#173A2E] text-[11px] font-black text-[#D8FF72]">{participant.initials || initials(participant.name)}</span>
      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 flex-wrap items-center gap-2"><b className="truncate text-sm text-[#29483B]">{participant.name || 'Customer'}</b>{participant.code && <span className="rounded-md bg-[#EDF4EF] px-2 py-0.5 font-mono text-[10px] font-extrabold text-[#24764F]">{participant.code}</span>}</div>
        <p className="mt-0.5 truncate text-[11px] text-[#82988E]">{participant.phone}{added ? ` · Added ${added}` : ''}</p>
      </div>
    </div>

    {participant.link && <div className="mt-3 flex min-w-0 items-center gap-2 rounded-lg bg-[#F5F8F5] py-2 pl-3 pr-1.5">
      <span className="min-w-0 flex-1 truncate font-mono text-[11px] text-[#60796E]">{participant.link}</span>
      <button type="button" onClick={() => { void copy(participant.link) }} aria-label={`Copy ${participant.name}’s referral link`} className="flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-[#173A2E] px-3 text-[11px] font-extrabold text-white hover:bg-[#235441]">{copied ? <Check size={13}/> : <Copy size={13}/>}<span>{copied ? 'Copied' : 'Copy link'}</span></button>
    </div>}

    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
      <div className="flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-[#71867C]">
        <span className="flex items-center gap-1"><Link2 size={13}/><b className="text-[#29483B]">{participant.referrals}</b> referrals</span>
        <span className="flex items-center gap-1"><BadgeCheck size={13} className="text-[#24764F]"/><b className="text-[#29483B]">{participant.paid}</b> paid</span>
        <span className="flex items-center gap-1"><Medal size={13} className="text-[#C77918]"/><b className="text-[#29483B]">{money(participant.earned)}</b> earned</span>
      </div>
      <button type="button" onClick={() => setExpanded(value => !value)} aria-expanded={expanded} className="rounded-lg border border-border px-3 py-1.5 text-[11px] font-extrabold text-[#3E584E] hover:border-[#9DB1A9]">{expanded ? 'View less' : 'View more'}</button>
    </div>

    {expanded && <dl className="mt-3 grid grid-cols-2 gap-3 border-t border-border pt-3 sm:grid-cols-4">
      {[
        { label: 'Referral code', value: participant.code || '—' },
        { label: 'Phone', value: participant.phone || '—' },
        { label: 'Pending', value: String(Math.max(0, participant.referrals - participant.paid)) },
        { label: 'Added', value: added ?? '—' },
      ].map(item => <div key={item.label} className="min-w-0"><dt className="text-[10px] text-[#82988E]">{item.label}</dt><dd className="truncate text-xs font-extrabold text-[#29483B]">{item.value}</dd></div>)}
    </dl>}
  </article>
}
