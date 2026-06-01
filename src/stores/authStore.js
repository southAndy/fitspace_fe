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

/**
 * Client-side auth state.
 * - accessToken lives in memory only (never localStorage) — XSS hardening.
 *   The refresh token is an httpOnly cookie the browser sends automatically.
 * - `status` drives the initial /auth/me bootstrap gate.
 */
export const useAuthStore = create((set, get) => ({
  user: null,
  accessToken: null,
  deviceId: getDeviceId(),
  status: 'loading', // loading | authenticated | guest

  isAuthenticated: () => !!get().user,
  isAdmin: () => get().user?.role === 'admin',

  setAccessToken: (accessToken) => set({ accessToken }),

  setSession: ({ user, accessToken }) =>
    set({ user, accessToken: accessToken ?? get().accessToken, status: 'authenticated' }),

  setUser: (user) => set({ user }),

  markGuest: () => set({ status: 'guest' }),

  logout: () => set({ user: null, accessToken: null, status: 'guest' }),
}))
