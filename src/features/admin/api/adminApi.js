import apiClient from '@/shared/lib/apiClient'

/** GET /admin/dashboard?date= → { stats, hourCounts, todayBookings } */
export async function getDashboard(date) {
  const { data } = await apiClient.get('/admin/dashboard', { params: { date } })
  return data
}

/** GET /admin/bookings?status=&q= */
export async function getAdminBookings({ status, q } = {}) {
  const { data } = await apiClient.get('/admin/bookings', { params: { status, q } })
  return data
}

/** PATCH /admin/bookings/:id — { status } or { checkedIn } */
export async function updateAdminBooking(id, patch) {
  const { data } = await apiClient.patch(`/admin/bookings/${id}`, patch)
  return data
}

/** GET /admin/venues/:id/availability → { closedHours } */
export async function getVenueAvailability(venueId) {
  const { data } = await apiClient.get(`/admin/venues/${venueId}/availability`)
  return data
}

/** PATCH /admin/venues/:id/availability — { closedHours } */
export async function updateVenueAvailability(venueId, closedHours) {
  await apiClient.patch(`/admin/venues/${venueId}/availability`, { closedHours })
}

/** GET /admin/class-schedules */
export async function getAdminClassSchedules() {
  const { data } = await apiClient.get('/admin/class-schedules')
  return data
}

/** PATCH /admin/class-schedules/:id — toggle active etc. */
export async function updateAdminClassSchedule(id, patch) {
  const { data } = await apiClient.patch(`/admin/class-schedules/${id}`, patch)
  return data
}
