import { setupWorker } from 'msw/browser'

import { handlers } from './handlers'

export const worker = setupWorker(...handlers)

/** Start MSW. Enabled when VITE_USE_MOCK !== 'false' (default on in dev). */
export async function enableMocking() {
  if (import.meta.env.VITE_USE_MOCK === 'false') return
  await worker.start({ onUnhandledRequest: 'bypass' })
}
