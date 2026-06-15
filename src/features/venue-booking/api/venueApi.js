import apiClient, { withIdempotency } from '@/shared/lib/apiClient'
import { formatISODate, slotToRange } from '@/shared/lib/date'

/** The backend's generic "resource" → the venue shape the UI renders. */
function toVenue(resource) {
  const name = resource.name ?? ''
  let category = '場地'
  let emoji = '📍'
  if (name.includes('泳池')) [category, emoji] = ['泳池', '🏊']
  else if (name.includes('籃球')) [category, emoji] = ['球場', '🏀']
  else if (name.includes('羽球')) [category, emoji] = ['球場', '🏸']
  return { id: resource.id, name, category, emoji, capacity: resource.capacity }
}

/** GET /resources → [{ id, name, category, emoji }] */
export async function getVenues() {
  const { data } = await apiClient.get('/resources', { params: { limit: 100 } })
  return (data.items ?? []).map(toVenue)
}

/**
 * GET /resources/:id/slots?date=YYYY-MM-DD&days=7 — one request covers the
 * whole week. The backend returns the full per-day slot table:
 * [{ date, slots: [{ from, to, available }] }]
 * → flattened to [{ date, hour, status: 'available' | 'taken' }]
 */
export async function getVenueSlots(venueId, weekStart, days = 7) {
  const { data } = await apiClient.get(`/resources/${venueId}/slots`, {
    params: { date: weekStart, days },
  })
  return (data ?? []).flatMap((day) =>
    (day.slots ?? []).map((s) => {
      const start = new Date(s.from)
      return {
        date: formatISODate(start), // local calendar date of the slot
        hour: start.getHours(),
        status: s.available ? 'available' : 'taken',
      }
    })
  )
}

/** POST /bookings → 201 booking, or 409 conflict. */
export async function bookSlot({ venueId, date, hour }, idempotencyKey) {
  const { from, to } = slotToRange(date, hour)
  const { data } = await apiClient.post(
    '/bookings',
    { resourceId: venueId, from, to },
    withIdempotency(idempotencyKey)
  )
  return data
}

/** POST /bookings/:id/cancel — releases the slot. */
export async function cancelBooking(bookingId, reason) {
  await apiClient.post(`/bookings/${bookingId}/cancel`, reason ? { reason } : {})
}

/**
 * Move a booking to a new slot. The backend has no reschedule endpoint, so
 * this is cancel + re-create (NOT atomic): if the re-book fails the original
 * slot is already released — callers must surface `err.rebookFailed`.
 */
export async function modifyBooking(bookingId, { newDate, newHour, venueId }) {
  await cancelBooking(bookingId, 'reschedule')
  try {
    return await bookSlot({ venueId, date: newDate, hour: newHour }, crypto.randomUUID())
  } catch (err) {
    err.rebookFailed = true
    throw err
  }
}
