// In-memory mock dataset seeded from the design prototype. Stateful for the
// session so booking / cancel / enroll actions reflect in subsequent reads.
import { BOOKING_HOURS, formatISODate, getWeekDates, startOfWeek } from '@/shared/lib/date'

export const venues = [
  { id: 'v1', name: '泳池 A 道', category: '泳池', emoji: '🏊' },
  { id: 'v2', name: '泳池 B 道', category: '泳池', emoji: '🏊' },
  { id: 'v3', name: '泳池 C 道', category: '泳池', emoji: '🏊' },
  { id: 'v4', name: '籃球場', category: '球場', emoji: '🏀' },
  { id: 'v5', name: '羽球場 A', category: '球場', emoji: '🏸' },
  { id: 'v6', name: '羽球場 B', category: '球場', emoji: '🏸' },
]

export const classes = [
  {
    id: 'c1',
    name: '晨間瑜珈',
    coach: '林 Mei',
    type: 'group',
    capacity: 12,
    duration: 60,
    color: '#059669',
    light: '#ECFDF5',
  },
  {
    id: 'c2',
    name: 'HIIT 燃脂',
    coach: '陳 Jack',
    type: 'group',
    capacity: 8,
    duration: 45,
    color: '#D97706',
    light: '#FFFBEB',
  },
  {
    id: 'c3',
    name: '私人游泳教學',
    coach: '王 Lisa',
    type: 'private',
    capacity: 1,
    duration: 60,
    color: '#7C3AED',
    light: '#F5F3FF',
  },
  {
    id: 'c4',
    name: '重訓私教',
    coach: '張 Kevin',
    type: 'private',
    capacity: 1,
    duration: 60,
    color: '#DB2777',
    light: '#FDF2F8',
  },
]

// Class schedules with the current user's status (member view).
export const schedules = [
  {
    id: 'cs1',
    classId: 'c1',
    day: 0,
    hour: 7,
    enrolled: 9,
    capacity: 12,
    waitlistCount: 2,
    myStatus: null,
    myWaitPos: null,
    active: true,
  },
  {
    id: 'cs2',
    classId: 'c1',
    day: 2,
    hour: 7,
    enrolled: 12,
    capacity: 12,
    waitlistCount: 5,
    myStatus: 'waitlist',
    myWaitPos: 3,
    active: true,
  },
  {
    id: 'cs3',
    classId: 'c2',
    day: 1,
    hour: 18,
    enrolled: 6,
    capacity: 8,
    waitlistCount: 0,
    myStatus: 'enrolled',
    myWaitPos: null,
    active: true,
  },
  {
    id: 'cs4',
    classId: 'c2',
    day: 3,
    hour: 18,
    enrolled: 8,
    capacity: 8,
    waitlistCount: 3,
    myStatus: null,
    myWaitPos: null,
    active: true,
  },
  {
    id: 'cs5',
    classId: 'c3',
    day: 0,
    hour: 10,
    enrolled: 1,
    capacity: 1,
    waitlistCount: 1,
    myStatus: null,
    myWaitPos: null,
    active: true,
  },
  {
    id: 'cs6',
    classId: 'c4',
    day: 4,
    hour: 14,
    enrolled: 0,
    capacity: 1,
    waitlistCount: 0,
    myStatus: null,
    myWaitPos: null,
    active: true,
  },
  {
    id: 'cs7',
    classId: 'c1',
    day: 4,
    hour: 7,
    enrolled: 10,
    capacity: 12,
    waitlistCount: 0,
    myStatus: null,
    myWaitPos: null,
    active: true,
  },
  {
    id: 'cs8',
    classId: 'c2',
    day: 5,
    hour: 10,
    enrolled: 3,
    capacity: 8,
    waitlistCount: 0,
    myStatus: null,
    myWaitPos: null,
    active: false,
  },
]

// Per-venue closed hours (admin availability).
export const closedHours = { v1: [6] }

// ── Slots: deterministic availability per venue|date|hour ────────────────────
const hash = (str) => {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return ((h >>> 0) % 1000) / 1000
}

// User's own venue bookings, anchored to the current week so they overlay as
// "mine" on the calendar. Mutated by booking actions.
const weekStart = startOfWeek(new Date())
const weekDates = getWeekDates(weekStart)
export const myVenueBookings = [
  { id: 'b-mine-1', venueId: 'v1', date: formatISODate(weekDates[0]), hour: 8 },
  { id: 'b-mine-2', venueId: 'v5', date: formatISODate(weekDates[2]), hour: 19 },
]

let bookingSeq = 100
export const nextBookingId = () => `b-${bookingSeq++}`

/** Status for one slot, factoring in admin-closed hours + my bookings. */
export function slotStatus(venueId, date, hour) {
  if ((closedHours[venueId] || []).includes(hour)) return 'taken'
  if (myVenueBookings.some((b) => b.venueId === venueId && b.date === date && b.hour === hour)) {
    // Reported as available here; the client overlays "mine" from /me/bookings.
    return 'available'
  }
  const r = hash(`${venueId}|${date}|${hour}`)
  return r < 0.18 ? 'taken' : r < 0.23 ? 'full' : 'available'
}

export function venueWeekSlots(venueId, weekStartStr) {
  const dates = getWeekDates(new Date(`${weekStartStr}T00:00:00`))
  const out = []
  dates.forEach((d) => {
    const ds = formatISODate(d)
    BOOKING_HOURS.forEach((h) =>
      out.push({ date: ds, hour: h, status: slotStatus(venueId, ds, h) })
    )
  })
  return out
}

// ── Admin bookings list ──────────────────────────────────────────────────────
export const adminBookings = [
  {
    id: 'b001',
    user: '張小明',
    avatar: '張',
    type: 'venue',
    venueName: '泳池 A 道',
    date: formatISODate(weekDates[0]),
    hour: 8,
    status: 'confirmed',
    checkedIn: true,
  },
  {
    id: 'b002',
    user: '李美華',
    avatar: '李',
    type: 'venue',
    venueName: '籃球場',
    date: formatISODate(weekDates[0]),
    hour: 14,
    status: 'confirmed',
    checkedIn: false,
  },
  {
    id: 'b003',
    user: '王大衛',
    avatar: '王',
    type: 'class',
    className: 'HIIT 燃脂',
    date: formatISODate(weekDates[1]),
    hour: 18,
    status: 'confirmed',
    checkedIn: false,
  },
  {
    id: 'b004',
    user: '陳雅婷',
    avatar: '陳',
    type: 'class',
    className: '晨間瑜珈',
    date: formatISODate(weekDates[2]),
    hour: 7,
    status: 'waitlist',
    checkedIn: false,
  },
  {
    id: 'b005',
    user: '林志豪',
    avatar: '林',
    type: 'venue',
    venueName: '羽球場 A',
    date: formatISODate(weekDates[1]),
    hour: 19,
    status: 'confirmed',
    checkedIn: false,
  },
  {
    id: 'b006',
    user: '吳淑芬',
    avatar: '吳',
    type: 'venue',
    venueName: '泳池 B 道',
    date: formatISODate(weekDates[2]),
    hour: 9,
    status: 'confirmed',
    checkedIn: false,
  },
  {
    id: 'b007',
    user: '黃建宏',
    avatar: '黃',
    type: 'class',
    className: '重訓私教',
    date: formatISODate(weekDates[3]),
    hour: 14,
    status: 'confirmed',
    checkedIn: false,
  },
  {
    id: 'b008',
    user: '劉宗翰',
    avatar: '劉',
    type: 'venue',
    venueName: '羽球場 B',
    date: formatISODate(weekDates[3]),
    hour: 15,
    status: 'cancelled',
    checkedIn: false,
  },
  {
    id: 'b009',
    user: '許佳琪',
    avatar: '許',
    type: 'class',
    className: '晨間瑜珈',
    date: formatISODate(weekDates[0]),
    hour: 7,
    status: 'confirmed',
    checkedIn: true,
  },
  {
    id: 'b010',
    user: '蔡明哲',
    avatar: '蔡',
    type: 'venue',
    venueName: '籃球場',
    date: formatISODate(weekDates[4]),
    hour: 10,
    status: 'confirmed',
    checkedIn: false,
  },
]

export const todayStr = formatISODate(weekDates[0])
