import apiClient from '@/shared/lib/apiClient'
import { useAuthStore } from '@/stores/authStore'

/** POST /auth/login → { accessToken, user }, refresh set as httpOnly cookie. */
export async function login({ email, password }) {
  const { deviceId } = useAuthStore.getState()
  const { data } = await apiClient.post('/auth/login', { email, password, deviceId })
  useAuthStore.getState().setSession(data)
  return data
}

/** POST /auth/register → triggers email verification code. */
export async function register({ nickname, email, password }) {
  const { data } = await apiClient.post('/auth/register', { nickname, email, password })
  return data
}

/** POST /auth/verify-email → { accessToken, user }; completes signup + logs in. */
export async function verifyEmail({ email, code }) {
  const { data } = await apiClient.post('/auth/verify-email', { email, code })
  useAuthStore.getState().setSession(data)
  return data
}

/** POST /auth/resend-code */
export async function resendCode({ email }) {
  await apiClient.post('/auth/resend-code', { email })
}

/** GET /auth/me → restore session on app load. */
export async function fetchMe() {
  const { data } = await apiClient.get('/auth/me')
  return data.user
}

/** POST /auth/logout (current device only). */
export async function logout() {
  const { deviceId } = useAuthStore.getState()
  try {
    await apiClient.post('/auth/logout', { deviceId })
  } finally {
    useAuthStore.getState().logout()
  }
}
