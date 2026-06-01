import { create } from 'zustand'

/**
 * Cross-cutting UI state: the currently-open global modal and the
 * notification panel toggle. Feature-local modals stay in their own
 * components; this store is only for app-wide overlays (login/register).
 */
export const useUiStore = create((set) => ({
  // modal: null | { type: 'login' | 'register', context?: string }
  modal: null,
  openModal: (modal) => set({ modal }),
  closeModal: () => set({ modal: null }),

  notifOpen: false,
  setNotifOpen: (notifOpen) => set({ notifOpen }),
  toggleNotif: () => set((s) => ({ notifOpen: !s.notifOpen })),
}))
