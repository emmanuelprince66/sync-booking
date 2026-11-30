import { useState } from 'react'
import { Link } from 'react-router'
import { Check, Search, UserPlus } from 'lucide-react'
import { toast } from 'sonner'
import { useAddReferralParticipant } from '@/api/referrals'
import { useCustomers, type Customer } from '@/api/customers'
import { Button } from '@/components/ui/Button'
import { Modal, ModalFooter, ModalHeader } from '@/components/ui/Modal'
import { ListSkeleton } from '@/components/ui/Skeleton'
import { useDebounce } from '@/hooks/useDebounce'
import { initials } from '@/lib/format'
import { paths } from '@/routes/paths'
import { cn } from '@/lib/cn'

const errorText = (error: unknown) => error instanceof Error ? error.message : 'Could not add the participant.'

export function AddParticipantModal({ programmeId, onClose }: { programmeId: string; onClose: () => void }) {
  const [searchInput, setSearchInput] = useState('')
  const [selected, setSelected] = useState<Customer | null>(null)
  const [error, setError] = useState('')
  const search = useDebounce(searchInput.trim(), 400)
  const customers = useCustomers({ search, limit: 20 })
  const add = useAddReferralParticipant()

  const submit = () => {
    setError('')
    if (!selected) return setError('Choose a customer to enrol.')
    if (!selected.phone.trim()) return setError(`${selected.name} has no phone number saved. Add one to their profile first; the referral link is sent by SMS.`)
    add.mutate({ programmeId, name: selected.name, phone: selected.phone, email: selected.email }, {
      onSuccess: () => { toast.success('Participant added'); onClose() },
      onError: failure => toast.error(errorText(failure)),
    })
  }

  return <Modal open onClose={onClose} panelClassName="flex max-h-[calc(100dvh-2rem)] w-full max-w-[540px] flex-col overflow-hidden rounded-[24px] bg-white shadow-2xl">
    <ModalHeader title="Enrol a customer" eyebrow="Affiliate & Referral" description="Choose an existing customer to create their referral link." onClose={onClose} className="shrink-0"/>
    <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-6">
      <label className="flex h-11 items-center gap-2 rounded-xl border border-border bg-[#FBFCFA] px-3 focus-within:border-[#329661]">
        <Search size={16} className="shrink-0 text-[#82988E]"/>
        <input value={searchInput} onChange={event => { setSearchInput(event.target.value); setSelected(null) }} placeholder="Search name, phone or email" aria-label="Search customers" className="w-full min-w-0 bg-transparent text-sm font-semibold text-[#29483B] outline-none"/>
      </label>

      <div className="flex max-h-[320px] flex-col gap-2 overflow-y-auto">
        {customers.isLoading ? <ListSkeleton rows={4} rowClassName="flex items-center gap-3 rounded-xl border border-border p-3"/>
          : customers.isError ? <p className="rounded-xl border border-dashed border-[#E3BEB8] px-4 py-10 text-center text-xs text-[#9A3B2F]">Could not load customers. Close and try again.</p>
            : (customers.data?.customers ?? []).length === 0 ? <div className="rounded-xl border border-dashed border-border px-4 py-10 text-center">
              <p className="text-sm font-black text-[#173A2E]">{search ? 'No customers match' : 'No customers yet'}</p>
              <p className="mt-1 text-xs text-[#71867C]">{search ? 'Try another name or phone number.' : 'Add a customer before enrolling them.'}</p>
              {!search && <Link to={paths.clients} onClick={onClose} className="mt-3 inline-flex items-center gap-1.5 text-xs font-extrabold text-[#24764F] hover:underline"><UserPlus size={14}/>Go to Clients</Link>}
            </div>
              : customers.data?.customers.map(customer => {
                const isSelected = selected?.id === customer.id
                return <button key={customer.id} type="button" onClick={() => { setSelected(customer); setError('') }} aria-pressed={isSelected} className={cn('flex w-full min-w-0 items-center gap-3 rounded-xl border p-3 text-left transition', isSelected ? 'border-[#329661] bg-[#E8F7ED]' : 'border-border bg-white hover:border-[#9DB1A9]')}>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#EDF4EF] text-[11px] font-black text-[#24764F]">{initials(customer.name)}</span>
                  <span className="min-w-0 flex-1"><b className="block truncate text-sm text-[#29483B]">{customer.name}</b><span className="mt-0.5 block truncate text-[11px] text-[#82988E]">{customer.phone || 'No phone saved'}{customer.email ? ` · ${customer.email}` : ''}</span></span>
                  {isSelected && <Check size={17} className="shrink-0 text-[#24764F]"/>}
                </button>
              })}
      </div>
      {error && <p role="alert" className="rounded-xl bg-[#FFF1EF] px-3 py-2 text-xs font-bold text-[#9A3B2F]">{error}</p>}
    </div>
    <ModalFooter>
      <Button variant="ghost" onClick={onClose}>Cancel</Button>
      <Button onClick={submit} loading={add.isPending} disabled={!selected}>{selected ? `Enrol ${selected.name}` : 'Enrol customer'}</Button>
    </ModalFooter>
  </Modal>
}
