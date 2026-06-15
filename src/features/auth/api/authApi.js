import apiClient from '@/shared/lib/apiClient'
import { useAuthStore } from '@/stores/authStore'

/** Backend user (camelCase or auth snake_case) → frontend user shape. */
function toUser(u) {
  if (!u) return null
  return {
    id: u.id ?? u.user_id,
    email: u.email,
    nickname: u.name ?? u.nickname,
    role: u.role ?? 'member',
    emailVerified: u.email_verified ?? !!u.emailVerifiedAt,
  }
}

/**
 * POST /auth/login → { user, tokens: { access_token, refresh_token } }.
 * The login payload's user has no `role`, so we follow up with GET /users/me
 * for the full profile before marking the session authenticated.
 */
export async function login({ email, password }) {
  const { data } = await apiClient.post('/auth/login', { email, password })
  useAuthStore.getState().setTokens({
    accessToken: data.tokens.access_token,
    refreshToken: data.tokens.refresh_token,
  })
  const user = await fetchMe().catch(() => toUser(data.user))
  useAuthStore.getState().setSession({ user })
  return user
}

/** POST /auth/register → triggers email verification code. */
export async function register({ nickname, email, password, passwordConfirm }) {
  const { data } = await apiClient.post('/auth/register', {
    email,
    password,
    password_confirm: passwordConfirm ?? password,
    name: nickname,
  })
  return data
}

/**
 * POST /auth/email/verify → { user_id, email, email_verified }.
 * The backend does not issue tokens on verify, so when the caller still has
 * the password (registration flow) we log in right after to complete signup.
 */
export async function verifyEmail({ email, code, password }) {
  const { data } = await apiClient.post('/auth/email/verify', { email, code })
  if (password) await login({ email, password })
  return data
}

/** POST /auth/email/resend (rate-limited: 3/min). */
export async function resendCode({ email }) {
  await apiClient.post('/auth/email/resend', { email })
}

/** GET /users/me → restore/refresh the current user's profile. */
export async function fetchMe() {
  const { data } = await apiClient.get('/users/me')
  return toUser(data)
}

/** POST /auth/logout — best-effort server side, always clears local state. */
export async function logout() {
  try {
    await apiClient.post('/auth/logout')
  } finally {
    useAuthStore.getState().logout()
  }
}
