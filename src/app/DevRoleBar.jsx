import { useLocation, useNavigate } from 'react-router-dom'

import styles from './DevRoleBar.module.css'

import { useAuthStore } from '@/stores/authStore'
import { useDevSettingsStore } from '@/stores/devSettingsStore'

const MEMBER_USER = { id: 'u-self', nickname: '張小明', email: 'me@fitspace.test', role: 'member' }
const ADMIN_USER = {
  id: 'u-admin',
  nickname: '管理員',
  email: 'admin@fitspace.test',
  role: 'admin',
}

/**
 * Dev-only view switcher (the prototype's black tweak bar). Lets you flip
 * member/admin and logged-in/guest without a real backend round-trip. Renders
 * only in dev; in production roles come from the JWT session.
 */
function DevRoleBar() {
  const navigate = useNavigate()
  const location = useLocation()
  const user = useAuthStore((s) => s.user)
  const { forcedOffline, setForcedOffline } = useDevSettingsStore()

  const isAdmin = location.pathname.startsWith('/admin')
  const loggedIn = !!user

  const setView = (view) => {
    if (view === 'admin') {
      useAuthStore.getState().setSession({ user: ADMIN_USER, accessToken: 'dev' })
      navigate('/admin/dashboard')
    } else {
      if (user?.role === 'admin') useAuthStore.getState().logout()
      navigate('/venues')
    }
  }

  const setLoggedIn = (v) => {
    if (v) useAuthStore.getState().setSession({ user: MEMBER_USER, accessToken: 'dev' })
    else useAuthStore.getState().logout()
  }

  return (
    <div className={styles.bar}>
      <span className={styles.dim}>視角</span>
      {[
        ['member', '👤 會員端'],
        ['admin', '🛠 管理員端'],
      ].map(([v, label]) => {
        const active = v === 'admin' ? isAdmin : !isAdmin
        return (
          <button
            key={v}
            className={`${styles.pill} ${active ? styles.pillActive : ''}`}
            onClick={() => setView(v)}
          >
            {label}
          </button>
        )
      })}

      {!isAdmin && (
        <>
          <div className={styles.sep} />
          <span className={styles.dim}>登入狀態</span>
          {[
            [true, '✓ 已登入'],
            [false, '👁 訪客'],
          ].map(([v, label]) => (
            <button
              key={String(v)}
              className={`${styles.pill} ${loggedIn === v ? styles.pillGreen : ''}`}
              onClick={() => setLoggedIn(v)}
            >
              {label}
            </button>
          ))}
        </>
      )}

      <div className={styles.sep} />
      <button
        className={`${styles.pill} ${forcedOffline ? styles.pillAmber : ''}`}
        onClick={() => setForcedOffline(forcedOffline ? undefined : true)}
      >
        {forcedOffline ? '🟠 離線模擬中' : '模擬離線'}
      </button>

      <span className={styles.tag}>FitSpace 預約系統 · Dev</span>
    </div>
  )
}

export default DevRoleBar
