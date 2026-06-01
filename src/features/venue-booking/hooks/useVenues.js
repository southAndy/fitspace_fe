import { useEffect, useState } from 'react'

import { getVenues } from '../api/venueApi'

/** Lightweight venue list (for display metadata). */
export function useVenues() {
  const [venues, setVenues] = useState([])
  useEffect(() => {
    let cancelled = false
    getVenues()
      .then((v) => !cancelled && setVenues(v))
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])
  return venues
}
