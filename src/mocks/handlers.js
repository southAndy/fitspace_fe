import { http, HttpResponse } from 'msw'

import * as db from './db'

import { BOOKING_HOURS } from '@/shared/lib/date'

const API = '/api/v1'

// Auth / venues / bookings are now served by the real backend (mixed mode:
// MSW starts with onUnhandledRequest 'bypass', so those requests pass through
// to the Vite proxy). Only features the backend doesn't cover yet stay mocked:
// classes (enroll/waitlist) and the whole admin area.
export const handlers = [
  // ── My class bookings (the venue half comes from the real backend) ──
  http.get(`${API}/me/class-bookings`, () => {
    const classBookings = db.schedules
      .filter((s) => s.myStatus)
      .map((s) => ({
        scheduleId: s.id,
        classId: s.classId,
        day: s.day,
        hour: s.hour,
        myStatus: s.myStatus,
        myWaitPos: s.myWaitPos,
      }))
    return HttpResponse.json(classBookings)
  }),

  // ── Classes ────────────────────────────────────────────────
  http.get(`${API}/classes`, () => HttpResponse.json(db.classes)),
  http.get(`${API}/class-schedules`, () => HttpResponse.json(db.schedules)),
  http.post(`${API}/class-schedules/:id/enroll`, ({ params }) => {
    const s = db.schedules.find((x) => x.id === params.id)
    if (!s) return new HttpResponse(null, { status: 404 })
    if (s.enrolled >= s.capacity) {
      return HttpResponse.json({ code: 'FULL', message: '課程已額滿' }, { status: 409 })
    }
    s.enrolled += 1
    s.myStatus = 'enrolled'
    return HttpResponse.json({ schedule: s }, { status: 201 })
  }),
  http.post(`${API}/class-schedules/:id/waitlist`, ({ params }) => {
    const s = db.schedules.find((x) => x.id === params.id)
    if (!s) return new HttpResponse(null, { status: 404 })
    s.waitlistCount += 1
    s.myStatus = 'waitlist'
    s.myWaitPos = s.waitlistCount
    return HttpResponse.json({ waitPos: s.myWaitPos })
  }),
  http.delete(`${API}/class-schedules/:id/enrollment`, ({ params }) => {
    const s = db.schedules.find((x) => x.id === params.id)
    if (s) {
      if (s.myStatus === 'enrolled') s.enrolled = Math.max(0, s.enrolled - 1)
      if (s.myStatus === 'waitlist') s.waitlistCount = Math.max(0, s.waitlistCount - 1)
      s.myStatus = null
      s.myWaitPos = null
    }
    return new HttpResponse(null, { status: 204 })
  }),

  // ── Admin ──────────────────────────────────────────────────
  http.get(`${API}/admin/dashboard`, () => {
    const today = db.adminBookings.filter((b) => b.date === db.todayStr)
    const hourCounts = BOOKING_HOURS.map((h) => ({
      h,
      count: today.filter((b) => b.hour === h).length,
    }))
    return HttpResponse.json({
      dateLabel: `${db.todayStr}`,
      stats: {
        today: today.length,
        todayDelta: '+3',
        confirmed: db.adminBookings.filter((b) => b.status === 'confirmed').length,
        waitlisted: db.adminBookings.filter((b) => b.status === 'waitlist').length,
        cancelled: db.adminBookings.filter((b) => b.status === 'cancelled').length,
      },
      hourCounts,
      todayBookings: today,
    })
  }),
  http.get(`${API}/admin/bookings`, () => HttpResponse.json(db.adminBookings)),
  http.patch(`${API}/admin/bookings/:id`, async ({ params, request }) => {
    const patch = await request.json()
    const b = db.adminBookings.find((x) => x.id === params.id)
    if (b) Object.assign(b, patch)
    return HttpResponse.json({ booking: b })
  }),
  http.get(`${API}/admin/venues/:id/availability`, ({ params }) =>
    HttpResponse.json({ closedHours: db.closedHours[params.id] || [] })
  ),
  http.patch(`${API}/admin/venues/:id/availability`, async ({ params, request }) => {
    const { closedHours } = await request.json()
    db.closedHours[params.id] = closedHours
    return new HttpResponse(null, { status: 204 })
  }),
  http.get(`${API}/admin/class-schedules`, () => HttpResponse.json(db.schedules)),
  http.patch(`${API}/admin/class-schedules/:id`, async ({ params, request }) => {
    const patch = await request.json()
    const s = db.schedules.find((x) => x.id === params.id)
    if (s) Object.assign(s, patch)
    return HttpResponse.json({ schedule: s })
  }),
]
