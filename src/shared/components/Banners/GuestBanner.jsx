import styles from './Banners.module.css'

import Button from '@/shared/ui/Button/Button'

function GuestBanner({ onLoginClick }) {
  return (
    <div className={styles.guest}>
      <span className={styles.emoji}>👋</span>
      <div className={styles.guestText}>
        <span className={styles.guestTitle}>歡迎瀏覽 FitSpace</span>
        <span className={styles.guestSub}>可自由查看各場地及課程時段，預約請先登入</span>
      </div>
      <Button size="sm" onClick={onLoginClick}>
        立即登入
      </Button>
    </div>
  )
}

export default GuestBanner
