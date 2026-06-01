import { useEffect } from 'react'

import { fetchMe } from '../api/authApi'

import { useAuthStore } from '@/stores/authStore'

/**
 * On first load, try to restore the session. The access token is in memory
 * only, so a page refresh starts with no token — the apiClient's 401 →
 * /auth/refresh flow mints a fresh one (via the httpOnly cookie) so /auth/me
 * succeeds for returning users; otherwise we fall back to guest.
 */
export function useBootstrapSession() {
  const status = useAuthStore((s) => s.status)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const user = await fetchMe()
        if (!cancelled) useAuthStore.getState().setSession({ user })
      } catch {
        if (!cancelled) useAuthStore.getState().markGuest()
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  return status
}
