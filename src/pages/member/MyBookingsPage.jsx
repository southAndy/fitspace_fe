import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'

import { cancelEnrollment } from '@/features/class-booking/api/classApi'
import { useClassSchedules } from '@/features/class-booking/hooks/useClassSchedules'
import CancelVenueModal from '@/features/my-bookings/components/CancelVenueModal'
import ModifyModal from '@/features/my-bookings/components/ModifyModal'
import MyBookings from '@/features/my-bookings/components/MyBookings'
import { useMyBookings } from '@/features/my-bookings/hooks/useMyBookings'
import { cancelBooking, getVenueSlots, modifyBooking } from '@/features/venue-booking/api/venueApi'
import { useVenues } from '@/features/venue-booking/hooks/useVenues'
import { formatISODate, getWeekDates, startOfWeek } from '@/shared/lib/date'
import { ModalOverlay, SuccessModal } from '@/shared/ui'

function MyBookingsPage() {
  const { isOffline } = useOutletContext()
  const { venueBookings, classBookings, reload } = useMyBookings()
  const { classes } = useClassSchedules()
  const venues = useVenues()
  const [modal, setModal] = useState(null)

  const weekStart = startOfWeek(new Date())
  const weekDates = getWeekDates(weekStart)

  const openModify = async (booking) => {
    // Fetch the venue's current-week availability for the picker grid.
    let venueSlots = {}
    try {
      const slots = await getVenueSlots(booking.venueId, formatISODate(weekStart))
      slots.forEach((s) => {
        venueSlots[`${s.date}|${s.hour}`] = s.status
      })
    } catch {
      venueSlots = {}
    }
    setModal({ type: 'modify', booking, venueSlots })
  }

  return (
    <>
      <MyBookings
        venueBookings={venueBookings}
        classBookings={classBookings}
        venues={venues}
        classes={classes}
        disabled={isOffline}
        onCancelVenue={(b) => setModal({ type: 'cancel-venue', booking: b })}
        onModifyVenue={openModify}
        onCancelClass={(b) => setModal({ type: 'cancel-class', booking: b })}
      />

      {modal && (
        <ModalOverlay onClose={() => setModal(null)} maxWidth={modal.type === 'modify' ? 540 : 440}>
          {modal.type === 'cancel-venue' && (
            <CancelVenueModal
              venue={venues.find((v) => v.id === modal.booking.venueId)}
              dateStr={modal.booking.date}
              hour={modal.booking.hour}
              onConfirm={async () => {
                await cancelBooking(modal.booking.id)
                await reload()
                setModal(null)
              }}
              onClose={() => setModal(null)}
            />
          )}
          {modal.type === 'modify' && (
            <ModifyModal
              venue={venues.find((v) => v.id === modal.booking.venueId)}
              weekDates={weekDates}
              venueSlots={modal.venueSlots}
              onConfirm={async ({ date, hour }) => {
                try {
                  await modifyBooking(modal.booking.id, {
                    venueId: modal.booking.venueId,
                    newDate: date,
                    newHour: hour,
                  })
                  await reload()
                  setModal({ type: 'success', title: '修改成功！', subtitle: '已更新您的預約時段' })
                } catch (err) {
                  await reload()
                  // modify = cancel + re-book（後端無改期 API）。重訂失敗時原時段已釋出。
                  setModal({
                    type: 'success',
                    emoji: '⚠️',
                    title: err.rebookFailed ? '原預約已取消，但新時段預約失敗' : '修改失敗',
                    subtitle: err.rebookFailed
                      ? '新時段可能剛被搶走，請重新選擇時段預約'
                      : err.message,
                  })
                }
              }}
              onClose={() => setModal(null)}
            />
          )}
          {modal.type === 'cancel-class' && (
            <div>
              <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 4 }}>取消課程</div>
              <div style={{ color: 'var(--color-muted)', fontSize: 14, marginBottom: 20 }}>
                確定要取消這堂課程嗎？
              </div>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setModal(null)}
                  style={{
                    padding: '8px 18px',
                    borderRadius: 8,
                    border: '1px solid var(--color-border)',
                    background: 'transparent',
                    cursor: 'pointer',
                  }}
                >
                  保留
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await cancelEnrollment(modal.booking.scheduleId)
                    await reload()
                    setModal(null)
                  }}
                  style={{
                    padding: '8px 18px',
                    borderRadius: 8,
                    border: 'none',
                    background: 'var(--color-danger-soft)',
                    color: 'var(--color-danger)',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  確定取消
                </button>
              </div>
            </div>
          )}
          {modal.type === 'success' && (
            <SuccessModal
              title={modal.title}
              subtitle={modal.subtitle}
              emoji={modal.emoji}
              onClose={() => setModal(null)}
            />
          )}
        </ModalOverlay>
      )}
    </>
  )
}

export default MyBookingsPage
