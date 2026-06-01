import { http, HttpResponse } from 'msw'

import * as db from './db'

import { BOOKING_HOURS } from '@/shared/lib/date'

const API = '/api'
const memberUser = { id: 'u-self', nickname: '張小明', email: 'me@fitspace.test', role: 'member' }

export const handlers = [
  // ── Auth ───────────────────────────────────────────────────
  http.post(`${API}/auth/login`, async ({ request }) => {
    const body = await request.json()
    const role = body.email?.startsWith('admin') ? 'admin' : 'member'
    return HttpResponse.json({ accessToken: 'mock-access', user: { ...memberUser, role } })
  }),
  http.post(`${API}/auth/register`, () => HttpResponse.json({ message: 'code sent' })),
  http.post(`${API}/auth/verify-email`, () =>
    HttpResponse.json({ accessToken: 'mock-access', user: memberUser })
  ),
  http.post(`${API}/auth/resend-code`, () => new HttpResponse(null, { status: 204 })),
  // Default: no session → guest (so the public/guest view shows on first load).
  http.get(`${API}/auth/me`, () => new HttpResponse(null, { status: 401 })),
  http.post(`${API}/auth/refresh`, () => new HttpResponse(null, { status: 401 })),
  http.post(`${API}/auth/logout`, () => new HttpResponse(null, { status: 204 })),

  // ── Venues & slots ─────────────────────────────────────────
  http.get(`${API}/venues`, () => HttpResponse.json(db.venues)),
  http.get(`${API}/venues/:id/slots`, ({ params, request }) => {
    const weekStart = new URL(request.url).searchParams.get('weekStart')
    return HttpResponse.json(db.venueWeekSlots(params.id, weekStart))
  }),

  http.get(`${API}/me/bookings`, () => {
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
    return HttpResponse.json({ venue: db.myVenueBookings, class: classBookings })
  }),

  http.post(`${API}/bookings`, async ({ request }) => {
    const { venueId, date, hour } = await request.json()
    // 25% simulated race condition → 409 (matches the prototype's conflict UX).
    if (Math.random() < 0.25) {
      return HttpResponse.json({ code: 'CONFLICT', message: '時段已被預約' }, { status: 409 })
    }
    const booking = { id: db.nextBookingId(), venueId, date, hour }
    db.myVenueBookings.push(booking)
    return HttpResponse.json({ booking }, { status: 201 })
  }),
  http.delete(`${API}/bookings/:id`, ({ params }) => {
    const i = db.myVenueBookings.findIndex((b) => b.id === params.id)
    if (i >= 0) db.myVenueBookings.splice(i, 1)
    return new HttpResponse(null, { status: 204 })
  }),
  http.patch(`${API}/bookings/:id`, async ({ params, request }) => {
    const { newDate, newHour } = await request.json()
    const b = db.myVenueBookings.find((x) => x.id === params.id)
    if (b) {
      b.date = newDate
      b.hour = newHour
    }
    return HttpResponse.json({ booking: b })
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
