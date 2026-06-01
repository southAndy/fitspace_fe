import { Outlet } from 'react-router-dom'

import styles from './MemberLayout.module.css'
import MemberSidebar from './MemberSidebar'
import MemberTopNav from './MemberTopNav'

import GuestBanner from '@/shared/components/Banners/GuestBanner'
import OfflineBanner from '@/shared/components/Banners/OfflineBanner'
import { useOnlineStatus } from '@/shared/hooks/useOnlineStatus'
import { useAuthStore } from '@/stores/authStore'
import { useDevSettingsStore } from '@/stores/devSettingsStore'
import { useUiStore } from '@/stores/uiStore'

/**
 * Member app chrome: top nav + offline/guest banners + sidebar + routed page.
 * Offline + multi-device are real concerns; in dev they can be simulated via
 * the dev settings store (the prototype's tweak panel).
 */
function MemberLayout() {
  const user = useAuthStore((s) => s.user)
  const loggedIn = !!user
  const openModal = useUiStore((s) => s.openModal)
  const setNotifOpen = useUiStore((s) => s.setNotifOpen)
  const { forcedOffline, multiDevice } = useDevSettingsStore()
  const isOffline = useOnlineStatus(forcedOffline)

  return (
    <div className={styles.app} onClick={() => setNotifOpen(false)}>
      <MemberTopNav multiDevice={multiDevice} />
      {isOffline && <OfflineBanner />}
      {!loggedIn && (
        <GuestBanner onLoginClick={() => openModal({ type: 'login', context: 'banner' })} />
      )}
      <div className={styles.body}>
        <MemberSidebar />
        <main className={styles.main}>
          <Outlet context={{ isOffline, loggedIn }} />
        </main>
      </div>
    </div>
  )
}

export default MemberLayout
