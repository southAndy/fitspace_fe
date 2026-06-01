import styles from './myBookingsModals.module.css'

import { formatMonthDay } from '@/shared/lib/date'
import { Button, Row } from '@/shared/ui'

function CancelVenueModal({ venue, dateStr, hour, onConfirm, onClose }) {
  const d = new Date(dateStr)
  return (
    <div>
      <div className={styles.emoji}>🗑</div>
      <div className={styles.title}>取消預約</div>
      <div className={styles.sub}>確定要取消以下預約嗎？</div>
      <div className={styles.detailDanger}>
        <Row label="場地" value={venue?.name} />
        <Row label="日期" value={formatMonthDay(d)} />
        <Row label="時段" value={`${hour}:00 – ${Number(hour) + 1}:00`} />
      </div>
      <div className={styles.note}>取消後時段將立即開放給其他使用者預約</div>
      <div className={styles.actions}>
        <Button variant="ghost" onClick={onClose}>
          保留預約
        </Button>
        <Button variant="danger" onClick={onConfirm}>
          確定取消
        </Button>
      </div>
    </div>
  )
}

export default CancelVenueModal
