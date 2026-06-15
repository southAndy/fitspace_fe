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

  // Top-nav dropdowns: notifications + the user/avatar menu. Only one may be
  // open at a time — opening one closes the other.
  notifOpen: false,
  setNotifOpen: (notifOpen) => set({ notifOpen }),
  toggleNotif: () => set((s) => ({ notifOpen: !s.notifOpen, menuOpen: false })),

  menuOpen: false,
  setMenuOpen: (menuOpen) => set({ menuOpen }),
  toggleMenu: () => set((s) => ({ menuOpen: !s.menuOpen, notifOpen: false })),

  /** Close every top-nav dropdown (used by the outside-click handler). */
  closeMenus: () => set({ notifOpen: false, menuOpen: false }),
}))
