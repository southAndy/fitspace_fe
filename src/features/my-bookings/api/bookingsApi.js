import apiClient from '@/shared/lib/apiClient'
import { rangeToSlot } from '@/shared/lib/date'

/** Backend booking (period tstzrange) → the { id, venueId, date, hour } the UI uses. */
function toVenueBooking(b) {
  const slot = rangeToSlot(b.period)
  if (!slot) return null
  return { id: b.id, venueId: b.resourceId, ...slot }
}

/**
 * The current user's bookings, split by type.
 * - venue: real backend (GET /bookings, confirmed only)
 * - class: MSW mock — the backend has no class/enrollment API yet
 * { venue: [{ id, venueId, date, hour }], class: [{ scheduleId, ... }] }
 */
export async function getMyBookings() {
  const [venueRes, classRes] = await Promise.all([
    apiClient.get('/bookings', { params: { status: 'confirmed', limit: 100 } }),
    apiClient.get('/me/class-bookings').catch(() => ({ data: [] })),
  ])
  return {
    venue: (venueRes.data.items ?? []).map(toVenueBooking).filter(Boolean),
    class: classRes.data ?? [],
  }
}
