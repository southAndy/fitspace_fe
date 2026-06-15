import { create } from 'zustand'

/** Stable per-browser device id (used for multi-device session handling). */
function getDeviceId() {
  const KEY = 'fitspace.deviceId'
  let id = localStorage.getItem(KEY)
  if (!id) {
    id = crypto.randomUUID()
    localStorage.setItem(KEY, id)
  }
  return id
}

const REFRESH_KEY = 'fitspace.refreshToken'

/**
 * Client-side auth state.
 * - accessToken lives in memory only (never localStorage) — XSS hardening.
 * - refreshToken is persisted to localStorage so a page refresh can restore
 *   the session. Known trade-off: the backend expects it as a Bearer header
 *   (no httpOnly cookie support yet); rotation + short access TTL mitigate.
 * - `status` drives the initial /users/me bootstrap gate.
 */
export const useAuthStore = create((set, get) => ({
  user: null,
  accessToken: null,
  refreshToken: localStorage.getItem(REFRESH_KEY),
  deviceId: getDeviceId(),
  status: 'loading', // loading | authenticated | guest

  isAuthenticated: () => !!get().user,
  isAdmin: () => get().user?.role === 'admin',

  setAccessToken: (accessToken) => set({ accessToken }),

  /** Store a rotated token pair (login / refresh both return one). */
  setTokens: ({ accessToken, refreshToken }) => {
    if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken)
    set({ accessToken, refreshToken: refreshToken ?? get().refreshToken })
  },

  setSession: ({ user, accessToken }) =>
    set({ user, accessToken: accessToken ?? get().accessToken, status: 'authenticated' }),

  setUser: (user) => set({ user }),

  markGuest: () => set({ status: 'guest' }),

  logout: () => {
    localStorage.removeItem(REFRESH_KEY)
    set({ user: null, accessToken: null, refreshToken: null, status: 'guest' })
  },
}))
