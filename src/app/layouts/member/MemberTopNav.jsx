import styles from './MemberLayout.module.css'

import { Avatar } from '@/shared/ui'
import { useAuthStore } from '@/stores/authStore'
import { useUiStore } from '@/stores/uiStore'

const NOTIFICATIONS = [
  { id: 1, text: '候補席次升至 #1 — 晨間瑜珈週三場', time: '5分鐘前', read: false },
  { id: 2, text: '明日 07:00 HIIT 燃脂提醒', time: '1小時前', read: false },
]

function MemberTopNav({ multiDevice }) {
  const user = useAuthStore((s) => s.user)
  const openModal = useUiStore((s) => s.openModal)
  const notifOpen = useUiStore((s) => s.notifOpen)
  const toggleNotif = useUiStore((s) => s.toggleNotif)
  const loggedIn = !!user
  const unread = NOTIFICATIONS.filter((n) => !n.read).length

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
        <Avatar size={36} variant="gradient">
          {user.nickname?.[0] || '我'}
        </Avatar>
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
