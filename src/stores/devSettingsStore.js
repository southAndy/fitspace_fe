import { create } from 'zustand'

/**
 * Dev-only simulation toggles (the prototype's Tweaks panel). In production
 * these defaults are inert: offline comes from the real network and
 * multi-device from the session. Exposed via the dev role-switch bar, which
 * only renders when import.meta.env.DEV is true.
 */
export const useDevSettingsStore = create((set) => ({
  forcedOffline: undefined, // undefined = use real navigator.onLine
  multiDevice: true,
  setForcedOffline: (forcedOffline) => set({ forcedOffline }),
  setMultiDevice: (multiDevice) => set({ multiDevice }),
}))
