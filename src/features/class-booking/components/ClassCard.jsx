import styles from './ClassCard.module.css'

import { DAY_LABELS_FULL } from '@/shared/lib/date'
import { Badge, Button, CapacityBar } from '@/shared/ui'

/** A single class schedule card with capacity bar and contextual action. */
function ClassCard({ schedule, onAction, disabled }) {
  const cls = schedule.cls
  if (!cls) return null
  const isFull = schedule.enrolled >= schedule.capacity
  const enrolled = schedule.myStatus === 'enrolled'
  const waitlisted = schedule.myStatus === 'waitlist'

  const actionLabel = enrolled
    ? '取消報名'
    : waitlisted
      ? '取消候補'
      : isFull
        ? '加入候補'
        : '立即報名'
  const variant = enrolled || waitlisted ? 'ghost' : isFull ? 'secondary' : 'primary'

  return (
    <div className={styles.card}>
      <div className={styles.head}>
        <div>
          <div className={styles.name}>{cls.name}</div>
          <div className={styles.meta}>
            {cls.coach} · {cls.duration} 分鐘
          </div>
        </div>
        <span className={styles.typeTag} style={{ background: cls.light, color: cls.color }}>
          {cls.type === 'private' ? '私教' : '團課'}
        </span>
      </div>

      <div className={styles.info}>
        <span>
          📅 {DAY_LABELS_FULL[schedule.day]} {schedule.hour}:00
        </span>
        <span>⏱ {cls.duration}分</span>
      </div>

      <div>
        <div className={styles.capLabel}>
          <span className={styles.capName}>名額</span>
          <span
            style={{ color: isFull ? 'var(--color-danger)' : 'var(--color-text)', fontWeight: 500 }}
          >
            {schedule.enrolled}/{schedule.capacity}
            {schedule.waitlistCount > 0 && ` (+${schedule.waitlistCount} 候補)`}
          </span>
        </div>
        <CapacityBar enrolled={schedule.enrolled} capacity={schedule.capacity} color={cls.color} />
      </div>

      <div className={styles.footer}>
        {enrolled && (
          <Badge color="var(--color-success)" bg="var(--color-success-soft)">
            已報名
          </Badge>
        )}
        {waitlisted && (
          <Badge color="var(--color-warning)" bg="var(--color-warning-soft)">
            候補中 #{schedule.myWaitPos}
          </Badge>
        )}
        {!schedule.myStatus && <span />}
        <Button size="sm" variant={variant} onClick={() => onAction(schedule)} disabled={disabled}>
          {actionLabel}
        </Button>
      </div>
    </div>
  )
}

export default ClassCard
