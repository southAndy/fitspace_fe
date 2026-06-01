export const DAY_LABELS = ['一', '二', '三', '四', '五', '六', '日']
export const DAY_LABELS_FULL = ['週一', '週二', '週三', '週四', '週五', '週六', '週日']

/** Booking hours shown in the calendar: 06:00–21:00. */
export const BOOKING_HOURS = Array.from({ length: 16 }, (_, i) => i + 6)

/** Local YYYY-MM-DD (avoids the UTC off-by-one of toISOString). */
export function formatISODate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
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
