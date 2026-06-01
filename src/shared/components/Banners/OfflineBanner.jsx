import styles from './Banners.module.css'

function OfflineBanner() {
  return (
    <div className={styles.offline}>
      <span className={styles.emoji}>⚠️</span>
      <div>
        <span className={styles.offlineTitle}>網路連線中斷</span>
        <span className={styles.offlineSub}>預約操作已暫停，系統恢復後將自動重試</span>
      </div>
      <div className={styles.dot} />
    </div>
  )
}

export default OfflineBanner
