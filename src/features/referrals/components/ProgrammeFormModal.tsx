import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import type { ReferralProgramme, ProgrammeInput } from '@/api/referrals'
import { useSaveReferralProgramme } from '@/api/referrals'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { FormModal } from '@/components/ui/Modal'
import { Toggle } from '@/components/ui/Toggle'

const errorText = (error: unknown, fallback: string) => error instanceof Error ? error.message : fallback

export function ProgrammeFormModal({ programme, onClose }: { programme?: ReferralProgramme; onClose: () => void }) {
  const editing = Boolean(programme)
  const save = useSaveReferralProgramme()
  const [values, setValues] = useState<Required<ProgrammeInput>>({
    name: programme?.name ?? '',
    rewardPercentage: programme ? String(programme.rewardPercentage) : '5',
    rewardCap: programme ? String(programme.rewardCap) : '50',
    notifySms: programme?.notifySms ?? true,
    notifyEmail: programme?.notifyEmail ?? false,
    active: programme?.active ?? true,
  })
  const [error, setError] = useState('')
  const update = <K extends keyof ProgrammeInput>(key: K, value: Required<ProgrammeInput>[K]) => setValues(current => ({ ...current, [key]: value }))

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    if (!values.name.trim()) return setError('Enter a programme name.')
    if (!(Number(values.rewardPercentage) > 0)) return setError('Enter a reward percentage above zero.')
    const cap = Number(values.rewardCap)
    if (values.rewardCap.trim() === '' || !Number.isInteger(cap) || cap < 0) return setError('Enter a whole-number reward cap.')
    const input: ProgrammeInput = editing ? values : { ...values, active: undefined }
    save.mutate({ id: programme?.id, input }, {
      onSuccess: () => { toast.success(editing ? 'Programme updated' : 'Referral programme created'); onClose() },
      onError: failure => toast.error(errorText(failure, editing ? 'Could not update the programme.' : 'Could not create the programme.')),
    })
  }

  return <FormModal open onClose={onClose} eyebrow="Affiliate & Referral" title={editing ? 'Programme settings' : 'New referral programme'}
    description={editing ? 'Update the reward terms and notifications.' : 'Set the reward customers earn for successful referrals.'}
    onSubmit={submit}
    footer={<><Button variant="ghost" onClick={onClose}>Cancel</Button><Button type="submit" loading={save.isPending}>{editing ? 'Save changes' : 'Create programme'}</Button></>}>
    <div className="space-y-5">
      {editing && <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-[#F8FAF7] p-4">
        <div><p className="text-sm font-extrabold text-[#29483B]">{values.active ? 'Programme is active' : 'Programme is paused'}</p><p className="mt-1 text-xs text-[#71867C]">Paused programmes stop earning new referral rewards.</p></div>
        <Toggle enabled={values.active} onChange={active => update('active', active)} label={values.active ? 'Pause programme' : 'Start programme'}/>
      </div>}
      <Field label="Programme name" value={values.name} onChange={event => update('name', event.target.value)} placeholder="e.g. Bring a Friend"/>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Reward rate" value={values.rewardPercentage} onChange={event => update('rewardPercentage', event.target.value.replace(/[^\d.]/g, ''))} inputMode="decimal" suffix="%"
          hint="Share of the referred customer’s spend paid to the referrer."/>
        <Field label="Reward cap" value={values.rewardCap} onChange={event => update('rewardCap', event.target.value.replace(/\D/g, ''))} inputMode="numeric"
          hint="Maximum referrals that can earn a reward."/>
      </div>
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-4 rounded-xl border border-border p-4">
          <div><p className="text-sm font-extrabold text-[#29483B]">SMS notifications</p><p className="mt-1 text-xs text-[#71867C]">Text the referrer when a referral lands.</p></div>
          <Toggle enabled={values.notifySms} onChange={notifySms => update('notifySms', notifySms)} label="SMS notifications"/>
        </div>
        <div className="flex items-center justify-between gap-4 rounded-xl border border-border p-4">
          <div><p className="text-sm font-extrabold text-[#29483B]">Email notifications</p><p className="mt-1 text-xs text-[#71867C]">Email the referrer the same updates.</p></div>
          <Toggle enabled={values.notifyEmail} onChange={notifyEmail => update('notifyEmail', notifyEmail)} label="Email notifications"/>
        </div>
      </div>
      {error && <p role="alert" className="rounded-xl bg-[#FFF1EF] px-3 py-2 text-xs font-bold text-[#9A3B2F]">{error}</p>}
    </div>
  </FormModal>
}
