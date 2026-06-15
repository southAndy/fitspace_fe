export const DAY_LABELS = ['一', '二', '三', '四', '五', '六', '日']
export const DAY_LABELS_FULL = ['週一', '週二', '週三', '週四', '週五', '週六', '週日']

/**
 * Booking hours shown in the calendar: start hours 09:00–21:00 (13 slots).
 * Mirrors the backend's business hours (09:00–22:00 Taipei, 60-min slots) —
 * see booking_service src/modules/resources/business-hours.ts.
 */
export const BOOKING_HOURS = Array.from({ length: 13 }, (_, i) => i + 9)

/** Local YYYY-MM-DD (avoids the UTC off-by-one of toISOString). */
export function formatISODate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** Local calendar slot (YYYY-MM-DD + hour) → UTC ISO { from, to } (1h slot). */
export function slotToRange(dateStr, hour) {
  const from = new Date(`${dateStr}T${String(hour).padStart(2, '0')}:00:00`)
  const to = new Date(from)
  to.setHours(to.getHours() + 1)
  return { from: from.toISOString(), to: to.toISOString() }
}

/**
 * Backend booking period (Postgres tstzrange string like
 * `["2026-06-11 02:00:00+00","2026-06-11 03:00:00+00")`) → local { date, hour }.
 */
export function rangeToSlot(period) {
  if (!period) return null
  let startRaw = String(period)
    .replace(/^[[(]/, '')
    .split(',')[0]
    .replace(/^"|"$/g, '')
    .replace(' ', 'T') // pg "YYYY-MM-DD HH:mm:ss+00" → ISO-ish for Date()
  if (/[+-]\d{2}$/.test(startRaw)) startRaw += ':00' // "+00" → "+00:00" (Safari)
  const start = new Date(startRaw)
  if (Number.isNaN(start.getTime())) return null
  return { date: formatISODate(start), hour: start.getHours() }
}

/** Monday 00:00 of the week containing `date`. */
export function startOfWeek(date) {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  const day = (d.getDay() + 6) % 7 // Mon=0 … Sun=6
  d.setDate(d.getDate() - day)
  return d
}

/** 7 consecutive dates starting at `weekStart`. */
export function getWeekDates(weekStart) {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart)
    d.setDate(d.getDate() + i)
    return d
  })
}

/** Add `weeks` to a week-start date. */
export function addWeeks(weekStart, weeks) {
  const d = new Date(weekStart)
  d.setDate(d.getDate() + weeks * 7)
  return d
}

export function isSameDay(a, b) {
  return a.toDateString() === b.toDateString()
}

export function formatMonthDay(date) {
  return date.toLocaleDateString('zh-TW', { month: 'long', day: 'numeric' })
}

export function formatFullDate(date) {
  return date.toLocaleDateString('zh-TW', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  })
}
