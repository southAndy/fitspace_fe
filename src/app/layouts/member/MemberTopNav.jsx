import { useNavigate } from 'react-router-dom'

import styles from './MemberLayout.module.css'

import { logout } from '@/features/auth/api/authApi'
import { Avatar } from '@/shared/ui'
import { useAuthStore } from '@/stores/authStore'
import { useUiStore } from '@/stores/uiStore'

const NOTIFICATIONS = [
  { id: 1, text: '候補席次升至 #1 — 晨間瑜珈週三場', time: '5分鐘前', read: false },
  { id: 2, text: '明日 07:00 HIIT 燃脂提醒', time: '1小時前', read: false },
]

function MemberTopNav({ multiDevice }) {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const openModal = useUiStore((s) => s.openModal)
  const notifOpen = useUiStore((s) => s.notifOpen)
  const toggleNotif = useUiStore((s) => s.toggleNotif)
  const menuOpen = useUiStore((s) => s.menuOpen)
  const toggleMenu = useUiStore((s) => s.toggleMenu)
  const closeMenus = useUiStore((s) => s.closeMenus)
  const loggedIn = !!user
  const unread = NOTIFICATIONS.filter((n) => !n.read).length

  const handleLogout = async () => {
    closeMenus()
    // authApi.logout() revokes the server session (best-effort) then clears
    // local state; status flips to guest and RequireAuth bounces protected
    // pages, so send the user somewhere public.
    await logout()
    navigate('/venues')
  }

  return (
    <div className={styles.topnav}>
      <div className={styles.logo}>
        <span className={styles.logoAccent}>Fit</span>Space
      </div>
      <div style={{ flex: 1 }} />

      {/* {loggedIn && multiDevice && (
        <div className={styles.deviceBadge}>
          <span>💻</span>
          <span>2 裝置登入</span>
        </div>
      )} */}

      {loggedIn && (
        <div style={{ position: 'relative' }}>
          {/* <button
            type="button"
            className={styles.bell}
            onClick={(e) => {
              e.stopPropagation()
              toggleNotif()
            }}
            aria-label="通知"
          >
            🔔
            {unread > 0 && <span className={styles.bellDot} />}
          </button> */}
          {notifOpen && (
            <div className={styles.notifPanel} onClick={(e) => e.stopPropagation()}>
              <div className={styles.notifHead}>通知</div>
              {NOTIFICATIONS.map((n) => (
                <div
                  key={n.id}
                  className={`${styles.notifItem} ${n.read ? '' : styles.notifUnread}`}
                >
                  <div className={styles.notifText}>{n.text}</div>
                  <div className={styles.notifTime}>{n.time}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {loggedIn ? (
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            className={styles.avatarBtn}
            onClick={(e) => {
              e.stopPropagation()
              toggleMenu()
            }}
            aria-label="會員選單"
            aria-expanded={menuOpen}
          >
            <Avatar size={36} variant="gradient">
              {user.nickname?.[0] || '我'}
            </Avatar>
          </button>
          {menuOpen && (
            <div className={styles.menuPanel} onClick={(e) => e.stopPropagation()}>
              <div className={styles.menuHead}>
                <div className={styles.menuName}>{user.nickname || '會員'}</div>
                {user.email && <div className={styles.menuEmail}>{user.email}</div>}
              </div>
              <button
                type="button"
                className={styles.menuItem}
                onClick={() => {
                  closeMenus()
                  navigate('/my-bookings')
                }}
              >
                我的預約
              </button>
              <button
                type="button"
                className={`${styles.menuItem} ${styles.menuItemDanger}`}
                onClick={handleLogout}
              >
                登出
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className={styles.authBtns}>
          <button
            type="button"
            className={styles.loginBtn}
            onClick={() => openModal({ type: 'login', context: 'top' })}
          >
            登入
          </button>
          <button
            type="button"
            className={styles.registerBtn}
            onClick={() => openModal({ type: 'register' })}
          >
            註冊
          </button>
        </div>
      )}
    </div>
  )
}

export default MemberTopNav
