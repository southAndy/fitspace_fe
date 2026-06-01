import { NavLink } from 'react-router-dom'

import styles from './AdminLayout.module.css'

const NAV = [
  { to: '/admin/dashboard', label: '儀表板', icon: '📊' },
  { to: '/admin/venues', label: '場地管理', icon: '🏟' },
  { to: '/admin/classes', label: '課程管理', icon: '🏋️' },
  { to: '/admin/bookings', label: '預約記錄', icon: '📋' },
]

function AdminSidebar() {
  return (
    <div className={styles.sidebar}>
      <div className={styles.logo}>
        <span className={styles.logoAccent}>Fit</span>Space 管理
      </div>
      {NAV.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) => `${styles.navItem} ${isActive ? styles.navActive : ''}`}
        >
          <span className={styles.navIcon}>{item.icon}</span>
          {item.label}
        </NavLink>
      ))}
      <div style={{ flex: 1 }} />
      <div className={styles.footer}>管理員 · admin@fitspace</div>
    </div>
  )
}

export default AdminSidebar
