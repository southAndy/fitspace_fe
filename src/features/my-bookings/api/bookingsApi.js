import apiClient from '@/shared/lib/apiClient'

/**
 * GET /me/bookings → the current user's bookings, split by type.
 * { venue: [{ id, venueId, date, hour }], class: [{ scheduleId, ... }] }
 */
export async function getMyBookings() {
  const { data } = await apiClient.get('/me/bookings')
  return data
}
