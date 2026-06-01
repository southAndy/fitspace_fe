import apiClient, { withIdempotency } from '@/shared/lib/apiClient'

/** GET /venues → [{ id, name, category, emoji }] */
export async function getVenues() {
  const { data } = await apiClient.get('/venues')
  return data
}

/** GET /venues/:id/slots?weekStart=YYYY-MM-DD → [{ date, hour, status }] */
export async function getVenueSlots(venueId, weekStart) {
  const { data } = await apiClient.get(`/venues/${venueId}/slots`, { params: { weekStart } })
  return data
}

/** POST /bookings → 201 { booking } or 409 conflict. */
export async function bookSlot({ venueId, date, hour }, idempotencyKey) {
  const { data } = await apiClient.post(
    '/bookings',
    { venueId, date, hour },
    withIdempotency(idempotencyKey)
  )
  return data
}

/** DELETE /bookings/:id — releases the slot. */
export async function cancelBooking(bookingId) {
  await apiClient.delete(`/bookings/${bookingId}`)
}

/** PATCH /bookings/:id — move to a new slot. */
export async function modifyBooking(bookingId, { newDate, newHour, venueId }) {
  const { data } = await apiClient.patch(`/bookings/${bookingId}`, { newDate, newHour, venueId })
  return data
}
