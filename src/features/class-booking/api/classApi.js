import apiClient from '@/shared/lib/apiClient'

/** GET /classes → [{ id, name, coach, type, capacity, duration, color, light }] */
export async function getClasses() {
  const { data } = await apiClient.get('/classes')
  return data
}

/** GET /class-schedules?weekStart= → schedule rows with enrollment + my status. */
export async function getClassSchedules(weekStart) {
  const { data } = await apiClient.get('/class-schedules', { params: { weekStart } })
  return data
}

/** POST /class-schedules/:id/enroll → enrolled, or 409 when full. */
export async function enroll(scheduleId) {
  const { data } = await apiClient.post(`/class-schedules/${scheduleId}/enroll`)
  return data
}

/** POST /class-schedules/:id/waitlist → { waitPos } */
export async function joinWaitlist(scheduleId) {
  const { data } = await apiClient.post(`/class-schedules/${scheduleId}/waitlist`)
  return data
}

/** DELETE /class-schedules/:id/enrollment — cancel enrollment or waitlist. */
export async function cancelEnrollment(scheduleId) {
  await apiClient.delete(`/class-schedules/${scheduleId}/enrollment`)
}
