import { useState } from 'react'
import { Gift, Link2, TrendingUp, Users } from 'lucide-react'
import { useReferralOverview, useReferralProgrammes } from '@/api/referrals'
import { Button } from '@/components/ui/Button'
import { DateRangeFilter, type DateRange } from '@/components/ui/DateRangeFilter'
import { EmptyState, ErrorState, PageTitle } from '@/components/ui/misc'
import { Skeleton } from '@/components/ui/Skeleton'
import { usePermissions } from '@/hooks/usePermissions'
import { useFormatMoney } from '@/hooks/useFormatMoney'
import { toIsoDate } from '@/lib/dates'
import { ProgrammeCard } from './components/ProgrammeCard'
import { ProgrammeFormModal } from './components/ProgrammeFormModal'

const STEPS = [
  'Enrol an existing customer in a programme.',
  'They share their unique referral link.',
  'A new customer signs up using that link.',
  'The referrer earns rewards automatically.',
]

function MetricTile({ label, value, icon: Icon, tone }: { label: string; value: string; icon: typeof Gift; tone: string }) {
  return <div className="rounded-2xl border border-[#E2EAE5] bg-white p-4 shadow-[0_8px_28px_rgba(18,52,39,.025)] sm:p-5">
    <span className="grid h-10 w-10 place-items-center rounded-xl" style={{ backgroundColor: `${tone}16`, color: tone }}><Icon size={19}/></span>
    <p className="mt-4 break-words text-xl font-black tracking-tight text-[#173A2E] sm:text-2xl">{value}</p>
    <p className="mt-1 text-xs font-semibold text-[#75857D]">{label}</p>
  </div>
}

export default function ReferralsPage() {
  const money = useFormatMoney()
  const { canManageReferrals } = usePermissions()
  const [range, setRange] = useState<DateRange>()
  const [creating, setCreating] = useState(false)
  const overview = useReferralOverview()
  const programmes = useReferralProgrammes({
    startDate: range?.from ? toIsoDate(range.from) : '',
    endDate: range?.from ? toIsoDate(range.to ?? range.from) : '',
  })
  const stats = overview.data ? [
    { label: 'Programmes', value: overview.data.programmes.toLocaleString(), icon: Gift, tone: '#24764F' },
    { label: 'Participants', value: overview.data.participants.toLocaleString(), icon: Users, tone: '#3B6FB6' },
    { label: 'Total referrals', value: overview.data.referrals.toLocaleString(), icon: Link2, tone: '#6655BD' },
    { label: 'Paid out', value: money(overview.data.paidOut), icon: Gift, tone: '#C77918' },
    { label: 'Conversion', value: overview.data.conversion || '0%', icon: TrendingUp, tone: '#24764F' },
  ] : []
  const list = programmes.data ?? []

  return <div className="mx-auto max-w-[1192px] p-5 md:p-8">
    <PageTitle title="Affiliate & Referral" subtitle="Turn loyal customers into advocates for your business." actions={<>
      <DateRangeFilter value={range} onChange={setRange} placeholder="All time" className="w-full sm:w-56"/>
      {canManageReferrals && <Button onClick={() => setCreating(true)} icon="plus">New programme</Button>}
    </>}/>

    {overview.isError
      ? <ErrorState title="We couldn’t load referral metrics" onRetry={() => { void overview.refetch() }} className="mb-5"/>
      : <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {overview.isLoading ? Array.from({ length: 5 }, (_, index) => <Skeleton key={index} className="h-[126px] rounded-2xl"/>)
          : stats.map(stat => <MetricTile key={stat.label} {...stat}/>)}
      </div>}

    <section className="mb-6 rounded-2xl bg-[#173A2E] p-5 text-white sm:p-6">
      <p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-white/60">How <span className="text-[#D8FF72]">referrals</span> work</p>
      <ol className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {STEPS.map((step, index) => <li key={step} className="flex items-start gap-3">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#D8FF72] text-xs font-black text-[#173A2E]">{index + 1}</span>
          <p className="pt-1 text-xs leading-relaxed text-white/80">{step}</p>
        </li>)}
      </ol>
    </section>

    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div><h2 className="text-lg font-black text-[#173A2E]">Referral programmes</h2><p className="mt-0.5 text-xs font-semibold text-[#71867C]">Manage rewards, participants and referral performance.</p></div>
      <span className="text-xs font-bold text-[#82988E]">{programmes.isLoading ? 'Loading…' : `${list.length} programme${list.length === 1 ? '' : 's'}`}</span>
    </div>

    {programmes.isError ? <ErrorState title="We couldn’t load referral programmes" onRetry={() => { void programmes.refetch() }}/>
      : programmes.isLoading ? <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">{Array.from({ length: 2 }, (_, index) => <Skeleton key={index} className="h-[330px] rounded-2xl"/>)}</div>
        : list.length === 0 ? <div className="rounded-2xl border border-dashed border-[#C9D8CF] bg-white">
          <EmptyState icon={<Gift size={20}/>} title="No referral programmes yet" text="Create a programme to reward customers who bring new people to your business."
            action={canManageReferrals ? <Button onClick={() => setCreating(true)} icon="plus">Create programme</Button> : undefined}/>
        </div>
          : <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">{list.map(programme => <ProgrammeCard key={programme.id} programme={programme}/>)}</div>}

    {creating && <ProgrammeFormModal onClose={() => setCreating(false)}/>}
  </div>
}
