import { useCallback, useEffect, useMemo, useState } from 'react'

import { bookSlot, getVenueSlots, getVenues } from '../api/venueApi'

import {
  BOOKING_HOURS,
  addWeeks,
  formatISODate,
  getWeekDates,
  startOfWeek,
} from '@/shared/lib/date'

const slotKey = (venueId, date, hour) => `${venueId}|${date}|${hour}`
const newIdemKey = () => crypto.randomUUID()

/**
 * Member venue board orchestration: loads venues + the whole week's slots,
 * overlays the user's own bookings as "mine", and drives the booking modal
 * flow (confirm → success | conflict-with-alternatives).
 *
 * `myVenueBookings` and `schedules` are injected by the page so this feature
 * stays decoupled from class-booking / my-bookings.
 */
export function useVenueBoard({ loggedIn, myVenueBookings = [], schedules = [], onAfterChange }) {
  const today = useMemo(() => new Date(), [])
  const thisWeekStart = useMemo(() => startOfWeek(today), [today])

  const [venues, setVenues] = useState([])
  const [selectedVenueId, setSelectedVenueId] = useState(null)
  const [weekOffset, setWeekOffset] = useState(0)
  const [serverSlots, setServerSlots] = useState({}) // raw availability from API
  const [optimistic, setOptimistic] = useState({}) // local overrides after actions
  const [modal, setModal] = useState(null)

  const weekStart = useMemo(() => addWeeks(thisWeekStart, weekOffset), [thisWeekStart, weekOffset])
  const weekDates = useMemo(() => getWeekDates(weekStart), [weekStart])

  // Load venues once.
  useEffect(() => {
    let cancelled = false
    getVenues()
      .then((v) => {
        if (cancelled) return
        setVenues(v)
        setSelectedVenueId((cur) => cur || v[0]?.id || null)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  // Load every venue's slots for the visible week (enables mine overlay +
  // cross-venue conflict alternatives, like the prototype's global slot map).
  const reloadSlots = useCallback(async () => {
    if (venues.length === 0) return
    const ws = formatISODate(weekStart)
    const results = await Promise.all(
      venues.map((v) =>
        getVenueSlots(v.id, ws)
          .then((slots) => ({ v, slots }))
          .catch(() => ({ v, slots: [] }))
      )
    )
    const map = {}
    results.forEach(({ v, slots }) => {
      slots.forEach((s) => {
        map[slotKey(v.id, s.date, s.hour)] = s.status
      })
    })
    setServerSlots(map)
    setOptimistic({})
  }, [venues, weekStart])

  useEffect(() => {
    reloadSlots()
  }, [reloadSlots])

  // Merge: server slots ← optimistic overrides ← my bookings ("mine").
  const allSlots = useMemo(() => {
    const merged = { ...serverSlots, ...optimistic }
    if (loggedIn) {
      myVenueBookings.forEach((b) => {
        merged[slotKey(b.venueId, b.date, b.hour)] = 'mine'
      })
    }
    return merged
  }, [serverSlots, optimistic, myVenueBookings, loggedIn])

  // Slots for the selected venue, keyed by date|hour (what the calendar wants).
  const venueSlots = useMemo(() => {
    const out = {}
    if (!selectedVenueId) return out
    const prefix = `${selectedVenueId}|`
    for (const k in allSlots) {
      if (k.startsWith(prefix)) out[k.slice(prefix.length)] = allSlots[k]
    }
    return out
  }, [allSlots, selectedVenueId])

  // Schedules resolved against the selected venue's calendar (class labels).
  const calendarSchedules = useMemo(
    () => schedules.map((s) => ({ day: s.day, hour: s.hour, cls: s.cls })),
    [schedules]
  )

  const venueById = useCallback((id) => venues.find((v) => v.id === id), [venues])

  const findAlternatives = useCallback(
    (venueId, dateStr, hour) => {
      const venue = venueById(venueId)
      const sameVenue = [-2, -1, 1, 2]
        .map((delta) => {
          const h = hour + delta
          if (h < BOOKING_HOURS[0] || h > BOOKING_HOURS[BOOKING_HOURS.length - 1]) return null
          if (allSlots[slotKey(venueId, dateStr, h)] !== 'available') return null
          return {
            venueId,
            dateStr,
            hour: h,
            label: venue?.name,
            sublabel: `同場地 ${h}:00–${h + 1}:00`,
          }
        })
        .filter(Boolean)
      const otherVenues = venues
        .filter((v) => v.id !== venueId && v.category === venue?.category)
        .map((v) => {
          if (allSlots[slotKey(v.id, dateStr, hour)] !== 'available') return null
          return {
            venueId: v.id,
            dateStr,
            hour,
            label: v.name,
            sublabel: `同時段 ${hour}:00–${hour + 1}:00`,
          }
        })
        .filter(Boolean)
      return [...sameVenue, ...otherVenues].slice(0, 4)
    },
    [allSlots, venues, venueById]
  )

  // ── actions ────────────────────────────────────────────────
  const openSlot = useCallback(
    (venueId, dateStr, hour) => {
      const status = allSlots[slotKey(venueId, dateStr, hour)]
      if (status === 'mine') {
        setModal({ type: 'cancel-venue', venueId, dateStr, hour })
        return
      }
      if (status && status !== 'available') return
      setModal({ type: 'confirm-venue', venueId, dateStr, hour })
    },
    [allSlots]
  )

  const doBook = useCallback(
    async (venueId, dateStr, hour) => {
      try {
        await bookSlot({ venueId, date: dateStr, hour }, newIdemKey())
        setOptimistic((o) => ({ ...o, [slotKey(venueId, dateStr, hour)]: 'mine' }))
        setModal({ type: 'success-venue' })
        onAfterChange?.()
      } catch (err) {
        if (err.status === 409) {
          setOptimistic((o) => ({ ...o, [slotKey(venueId, dateStr, hour)]: 'taken' }))
          setModal({
            type: 'conflict',
            alternatives: findAlternatives(venueId, dateStr, hour),
          })
        } else {
          setModal({ type: 'error', message: err.message })
        }
      }
    },
    [findAlternatives, onAfterChange]
  )

  return {
    today,
    venues,
    venueById,
    selectedVenueId,
    setSelectedVenueId,
    weekOffset,
    prevWeek: () => setWeekOffset((w) => Math.max(0, w - 1)),
    nextWeek: () => setWeekOffset((w) => Math.min(1, w + 1)),
    weekDates,
    weekStart,
    venueSlots,
    calendarSchedules,
    modal,
    setModal,
    closeModal: () => setModal(null),
    openSlot,
    doBook,
    reloadSlots,
  }
}
