import { NavLink } from 'react-router-dom'

import styles from './MemberLayout.module.css'

import { useAuthStore } from '@/stores/authStore'

const ITEMS = [
  { to: '/venues', label: '場地預約', icon: '📅', requiresLogin: false },
  { to: '/classes', label: '課程報名', icon: '🏃', requiresLogin: false },
  { to: '/my-bookings', label: '我的預約', icon: '📋', requiresLogin: true },
]

function MemberSidebar() {
  const user = useAuthStore((s) => s.user)
  const loggedIn = !!user
  const items = ITEMS.filter((i) => loggedIn || !i.requiresLogin)

  return (
    <div className={styles.sidebar}>
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) => `${styles.navItem} ${isActive ? styles.navActive : ''}`}
        >
          <span className={styles.navIcon}>{item.icon}</span>
          <span className={styles.navLabel}>{item.label}</span>
        </NavLink>
      ))}
      {/* Desktop-only sidebar footer; hidden when the sidebar becomes a
          bottom tab bar on mobile. */}
      <div className={styles.sidebarFooter}>
        {loggedIn ? (
          <div className={styles.userName}>{user.nickname || '會員'}</div>
        ) : (
          <div className={styles.loginHint}>💡 登入後可查看「我的預約」、收到候補與課前提醒</div>
        )}
      </div>
    </div>
  )
}

export default MemberSidebar
