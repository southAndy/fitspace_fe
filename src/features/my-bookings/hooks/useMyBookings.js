import { useCallback, useEffect, useState } from 'react'

import { getMyBookings } from '../api/bookingsApi'

import { useAuthStore } from '@/stores/authStore'

/**
 * Loads the current user's bookings. Returns venue + class bookings and a
 * `reload` to refresh after booking actions. Guests get empty lists.
 */
export function useMyBookings() {
  const loggedIn = useAuthStore((s) => !!s.user)
  const [venueBookings, setVenueBookings] = useState([])
  const [classBookings, setClassBookings] = useState([])
  const [loading, setLoading] = useState(loggedIn)

  const reload = useCallback(async () => {
    if (!loggedIn) {
      setVenueBookings([])
      setClassBookings([])
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const data = await getMyBookings()
      setVenueBookings(data.venue || [])
      setClassBookings(data.class || [])
    } catch {
      setVenueBookings([])
      setClassBookings([])
    } finally {
      setLoading(false)
    }
  }, [loggedIn])

  useEffect(() => {
    reload()
  }, [reload])

  return { venueBookings, classBookings, loading, reload }
}
