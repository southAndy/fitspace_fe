import { useOutletContext } from 'react-router-dom'

import { useClassSchedules } from '@/features/class-booking/hooks/useClassSchedules'
import CancelVenueModal from '@/features/my-bookings/components/CancelVenueModal'
import { useMyBookings } from '@/features/my-bookings/hooks/useMyBookings'
import { cancelBooking } from '@/features/venue-booking/api/venueApi'
import ConfirmVenueModal from '@/features/venue-booking/components/ConfirmVenueModal'
import ConflictModal from '@/features/venue-booking/components/ConflictModal'
import VenueCalendar from '@/features/venue-booking/components/VenueCalendar'
import { useVenueBoard } from '@/features/venue-booking/hooks/useVenueBoard'
import { ModalOverlay, SuccessModal } from '@/shared/ui'
import { useUiStore } from '@/stores/uiStore'

function VenuesPage() {
  const { isOffline, loggedIn } = useOutletContext()
  const openModal = useUiStore((s) => s.openModal)

  const { venueBookings, reload: reloadMine } = useMyBookings()
  const { schedules } = useClassSchedules()

  const board = useVenueBoard({
    loggedIn,
    myVenueBookings: venueBookings,
    schedules,
    onAfterChange: reloadMine,
  })

  const handleSlotClick = (venueId, dateStr, hour) => {
    if (!loggedIn) {
      openModal({ type: 'login', context: 'venue' })
      return
    }
    board.openSlot(venueId, dateStr, hour)
  }

  const handleCancel = async () => {
    const { venueId, dateStr, hour } = board.modal
    const booking = venueBookings.find(
      (b) => b.venueId === venueId && b.date === dateStr && b.hour === hour
    )
    board.closeModal()
    if (booking) {
      await cancelBooking(booking.id)
      await Promise.all([reloadMine(), board.reloadSlots()])
    }
  }

  const m = board.modal

  return (
    <>
      <VenueCalendar
        venues={board.venues}
        selectedVenueId={board.selectedVenueId}
        onSelectVenue={board.setSelectedVenueId}
        weekDates={board.weekDates}
        weekOffset={board.weekOffset}
        onPrevWeek={board.prevWeek}
        onNextWeek={board.nextWeek}
        slots={board.venueSlots}
        schedules={board.calendarSchedules}
        onSlotClick={handleSlotClick}
        isOffline={isOffline}
        today={board.today}
      />

      {m && (
        <ModalOverlay onClose={board.closeModal} maxWidth={m.type === 'conflict' ? 460 : 440}>
          {m.type === 'confirm-venue' && (
            <ConfirmVenueModal
              venue={board.venueById(m.venueId)}
              dateStr={m.dateStr}
              hour={m.hour}
              onConfirm={() => board.doBook(m.venueId, m.dateStr, m.hour)}
              onClose={board.closeModal}
            />
          )}
          {m.type === 'conflict' && (
            <ConflictModal
              alternatives={m.alternatives}
              onBookAlternative={(alt) => board.doBook(alt.venueId, alt.dateStr, alt.hour)}
              onRetry={board.closeModal}
              onClose={board.closeModal}
            />
          )}
          {m.type === 'cancel-venue' && (
            <CancelVenueModal
              venue={board.venueById(m.venueId)}
              dateStr={m.dateStr}
              hour={m.hour}
              onConfirm={handleCancel}
              onClose={board.closeModal}
            />
          )}
          {m.type === 'success-venue' && (
            <SuccessModal
              title="預約成功！"
              subtitle="時段已保留，記得準時到場"
              onClose={board.closeModal}
            />
          )}
          {m.type === 'error' && (
            <SuccessModal
              emoji="⚠️"
              title="操作失敗"
              subtitle={m.message}
              onClose={board.closeModal}
            />
          )}
        </ModalOverlay>
      )}
    </>
  )
}

export default VenuesPage
