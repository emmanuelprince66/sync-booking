import { useCallback } from 'react'
import { usePlanGate } from '@/api/plan'
import { usePermissions } from '@/hooks/usePermissions'
import { useUiStore } from '@/stores/ui-store'

/** Opens the app-wide booking dialogs (mounted once in the shell) from any screen. */
export function useBookingActions() {
  const setNewBookingOpen = useUiStore(state => state.setNewBookingOpen)
  const setSelectedBookingId = useUiStore(state => state.setSelectedBookingId)
  const { canAddBooking } = usePermissions()
  const gate = usePlanGate()
  // Monthly bookings on the plan are used up (no_of_bookings; -1 or unknown never blocks).
  const atBookingLimit = gate.atLimit('no_of_bookings')
  const bookingLimit = gate.limit('no_of_bookings')
  // Daily / weekly caps go by the booking's date, so a full today or week doesn't block booking other days:
  // just say so. The backend refuses a booking on a full day or week with a clear message.
  const capOf = (field: 'bookings_per_day' | 'bookings_per_week') => { const cap = gate.limit(field); return typeof cap === 'number' ? cap.toLocaleString() : '' }
  const bookingCapNote = gate.atLimit('bookings_per_week')
    ? `This week is fully booked on your plan (${capOf('bookings_per_week')} a week). You can still book from next Monday.`
    : gate.atLimit('bookings_per_day')
      ? `Today is fully booked on your plan (${capOf('bookings_per_day')} a day). You can still book other days.`
      : ''
  return {
    /** New booking (lib/access-map addBooking: bookings:create). */
    canAddBooking,
    atBookingLimit,
    bookingLimitNote: atBookingLimit ? `You’ve used all ${typeof bookingLimit === 'number' ? `${bookingLimit.toLocaleString()} ` : ''}bookings on your plan this month.` : '',
    /** Today or this week has reached the plan's booking cap (doesn't block other dates). */
    bookingCapNote: atBookingLimit ? '' : bookingCapNote,
    openNewBooking: useCallback(() => { if (!atBookingLimit) setNewBookingOpen(true) }, [atBookingLimit, setNewBookingOpen]),
    openBooking: useCallback((id: string) => setSelectedBookingId(id), [setSelectedBookingId]),
  }
}
