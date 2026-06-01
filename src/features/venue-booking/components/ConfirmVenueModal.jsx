import { useState } from 'react'

import styles from './venueModals.module.css'

import { formatFullDate } from '@/shared/lib/date'
import { Button, Row, Spinner } from '@/shared/ui'

/**
 * Booking confirmation. `onConfirm` should return a promise; while it resolves
 * we show the "checking with server" state (the prototype's optimistic-lock UX).
 */
function ConfirmVenueModal({ venue, dateStr, hour, price = 'NT$150', onConfirm, onClose }) {
  const [checking, setChecking] = useState(false)
  const d = new Date(dateStr)

  const handle = async () => {
    setChecking(true)
    try {
      await onConfirm()
    } finally {
      setChecking(false)
    }
  }

  return (
    <div>
      <div className={styles.emoji}>📅</div>
      <div className={styles.title}>確認預約</div>
      <div className={styles.sub}>請確認以下預約資訊</div>

      <div className={styles.detail}>
        <Row label="場地" value={venue?.name} />
        <Row label="日期" value={formatFullDate(d)} />
        <Row label="時段" value={`${hour}:00 – ${hour + 1}:00`} />
        <Row label="費用" value={price} />
      </div>

      {checking && (
        <div className={styles.checking}>
          <Spinner size={14} color="#0ea5e9" />
          <div>
            <div className={styles.checkingTitle}>正在向伺服器確認時段…</div>
            <div className={styles.checkingSub}>系統正在確保您的時段尚未被他人預約</div>
          </div>
        </div>
      )}

      <div className={styles.actions}>
        <Button variant="ghost" onClick={onClose} disabled={checking}>
          取消
        </Button>
        <Button onClick={handle} disabled={checking}>
          {checking ? '處理中…' : '確認預約'}
        </Button>
      </div>
    </div>
  )
}

export default ConfirmVenueModal
