import axios from 'axios'

import { useAuthStore } from '@/stores/authStore'

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  withCredentials: true, // send the httpOnly refresh cookie
  timeout: 15000,
})

// ── Request: attach the current access token + device id every call ──────────
apiClient.interceptors.request.use((config) => {
  const { accessToken, deviceId } = useAuthStore.getState()
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`
  if (deviceId) config.headers['X-Device-Id'] = deviceId
  return config
})

// ── Response: 401 → single-flight refresh + replay queued requests ───────────
let refreshing = null
let waiters = []

function resolveWaiters(token) {
  waiters.forEach((cb) => cb(token))
  waiters = []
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
  return {
    status,
    code: data?.code ?? 'UNKNOWN',
    message: data?.message ?? '發生錯誤，請稍後再試',
    raw: error,
  }
}

apiClient.interceptors.response.use(
  (res) => res,
  async (error) => {
    const { response, config } = error

    const shouldRefresh =
      response?.status === 401 && config && !config._retry && config.url !== '/auth/refresh'

    if (!shouldRefresh) {
      return Promise.reject(normalizeError(error))
    }

    config._retry = true

    if (!refreshing) {
      refreshing = apiClient
        .post('/auth/refresh')
        .then(({ data }) => {
          useAuthStore.getState().setAccessToken(data.accessToken)
          resolveWaiters(data.accessToken)
          return data.accessToken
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
