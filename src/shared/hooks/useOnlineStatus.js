import { useEffect, useState } from 'react'

/**
 * Returns whether the app is currently OFFLINE (true = offline).
 *
 * Tracks browser online/offline via navigator.onLine. Accepts an optional
 * `forced` override so the dev role-switch bar can simulate connectivity
 * (matches the prototype's tweak):
 *   - forced === true  → always offline
 *   - forced === false → always online
 *   - forced undefined → use the real navigator.onLine
 */
export function useOnlineStatus(forced) {
  const [online, setOnline] = useState(navigator.onLine)

  useEffect(() => {
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])

  if (forced === true) return true // forced offline
  if (forced === false) return false // forced online
  return !online
}
