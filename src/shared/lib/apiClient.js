import axios from 'axios'

import { useAuthStore } from '@/stores/authStore'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1'

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
})

// ── Request: attach the current access token + device id every call ──────────
apiClient.interceptors.request.use((config) => {
  const { accessToken, deviceId } = useAuthStore.getState()
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`
  if (deviceId) config.headers['X-Device-Id'] = deviceId
  return config
})

// ── Backend error codes → user-facing messages ───────────────────────────────
const ERROR_MESSAGES = {
  VALIDATION_ERROR: '輸入資料有誤，請檢查後再試',
  UNAUTHORIZED: '請先登入',
  FORBIDDEN: '沒有權限執行此操作（請確認已完成 Email 驗證）',
  NOT_FOUND: '找不到資料',
  CONFLICT: '操作衝突，請重新確認',
  TOO_MANY_REQUESTS: '操作太頻繁，請稍後再試',
  INTERNAL_SERVER_ERROR: '伺服器發生錯誤，請稍後再試',
}

function normalizeError(error) {
  if (!error.response) {
    // No response = network down / timeout / CORS. Backend's error shape
    // can't reach us here, so we supply a friendly fallback.
    return {
      status: 0,
      code: 'NETWORK',
      message: '網路連線中斷，請稍後再試',
      raw: error,
    }
  }
  const { status, data } = error.response
  const code = data?.code ?? 'UNKNOWN'
  if (data?.request_id) {
    // Surfaced for debugging against backend logs.
    console.warn(`[api] ${code} request_id=${data.request_id}`, data?.message)
  }
  return {
    status,
    code,
    message: ERROR_MESSAGES[code] ?? data?.message ?? '發生錯誤，請稍後再試',
    detail: data?.message,
    requestId: data?.request_id,
    raw: error,
  }
}

// ── Success: unwrap the backend's { data, message } envelope ─────────────────
// Real backend responses are wrapped by a global TransformInterceptor; MSW
// mock responses (classes/admin demo features) are not, so only unwrap when
// the envelope shape is present.
function unwrapEnvelope(res) {
  const body = res.data
  if (body && typeof body === 'object' && 'data' in body && 'message' in body) {
    res.data = body.data
  }
  return res
}

// ── Refresh: bare client so interceptors don't attach the (stale) access token
async function refreshTokens() {
  const { refreshToken } = useAuthStore.getState()
  if (!refreshToken) throw new Error('no refresh token')
  const { data: body } = await axios.post(`${BASE_URL}/auth/refresh`, null, {
    headers: { Authorization: `Bearer ${refreshToken}` },
  })
  // Backend rotates the pair: { data: { tokens: { access_token, refresh_token } } }
  const tokens = body?.data?.tokens ?? {}
  useAuthStore.getState().setTokens({
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token,
  })
  return tokens.access_token
}

// ── Response: 401 → single-flight refresh + replay queued requests ───────────
let refreshing = null
let waiters = []

function resolveWaiters(token) {
  waiters.forEach((cb) => cb(token))
  waiters = []
}

apiClient.interceptors.response.use(
  (res) => unwrapEnvelope(res),
  async (error) => {
    const { response, config } = error

    const shouldRefresh =
      response?.status === 401 &&
      config &&
      !config._retry &&
      // /auth/* 401s mean bad credentials / bad code, not an expired session.
      !String(config.url).startsWith('/auth/') &&
      !!useAuthStore.getState().refreshToken

    if (!shouldRefresh) {
      return Promise.reject(normalizeError(error))
    }

    config._retry = true

    if (!refreshing) {
      refreshing = refreshTokens()
        .then((accessToken) => {
          resolveWaiters(accessToken)
          return accessToken
        })
        .catch((err) => {
          waiters = []
          useAuthStore.getState().logout()
          throw err
        })
        .finally(() => {
          refreshing = null
        })
    }

    return new Promise((resolve, reject) => {
      waiters.push((newToken) => {
        config.headers.Authorization = `Bearer ${newToken}`
        resolve(apiClient(config))
      })
      refreshing.catch(() => reject(normalizeError(error)))
    })
  }
)

/** Spread into a request config to add an idempotency key. */
export const withIdempotency = (key) => ({ headers: { 'Idempotency-Key': key } })

export default apiClient
