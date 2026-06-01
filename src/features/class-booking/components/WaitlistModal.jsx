import { useState } from 'react'

import styles from './WaitlistModal.module.css'

import { Button, Row } from '@/shared/ui'

/** Full-class waitlist join (the prototype's Waitlist UX for classes). */
function WaitlistModal({ schedule, onJoin, onClose }) {
  const cls = schedule.cls
  const [joined, setJoined] = useState(false)

  if (joined) {
    return (
      <div className={styles.success}>
        <div className={styles.successIcon}>✅</div>
        <div className={styles.successTitle}>已加入候補名單</div>
        <div className={styles.successSub}>
          目前排隊位置：#{schedule.waitlistCount + 1}
          <br />
          有空位時將立即通知您
        </div>
        <Button onClick={onClose}>確定</Button>
      </div>
    )
  }

  return (
    <div>
      <div className={styles.emoji}>📋</div>
      <div className={styles.title}>課程已額滿</div>
      <div className={styles.sub}>{cls?.name} 目前已無剩餘名額，您可加入候補名單</div>
      <div className={styles.detail}>
        <Row label="課程" value={cls?.name} />
        <Row label="教練" value={cls?.coach} />
        <Row label="目前候補" value={`${schedule.waitlistCount} 人`} />
        <Row label="預計等候" value={`約 ${schedule.waitlistCount * 3 + 2} 小時通知`} />
      </div>
      <div className={styles.note}>加入後，若有名額釋出，系統將發送推播通知</div>
      <div className={styles.actions}>
        <Button variant="ghost" onClick={onClose}>
          取消
        </Button>
        <Button
          onClick={async () => {
            await onJoin()
            setJoined(true)
          }}
        >
          加入候補
        </Button>
      </div>
    </div>
  )
}

export default WaitlistModal
