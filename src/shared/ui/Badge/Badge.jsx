import styles from './Badge.module.css'

/** Base pill badge. Colors via inline CSS vars so callers can theme freely. */
function Badge({ children, color = 'var(--color-accent)', bg = 'var(--color-accent-soft)' }) {
  return (
    <span className={styles.badge} style={{ color, background: bg }}>
      {children}
    </span>
  )
}

const STATUS_MAP = {
  confirmed: { bg: 'var(--color-success-soft)', color: 'var(--color-success)', label: '已確認' },
  cancelled: { bg: 'var(--color-danger-soft)', color: 'var(--color-danger)', label: '已取消' },
  waitlist: { bg: 'var(--color-warning-soft)', color: 'var(--color-warning)', label: '候補中' },
  checkedin: { bg: 'var(--color-accent-soft)', color: 'var(--color-accent)', label: '已報到' },
  enrolled: { bg: 'var(--color-success-soft)', color: 'var(--color-success)', label: '已報名' },
  mine: { bg: 'var(--color-purple-soft)', color: 'var(--color-purple)', label: '已確認' },
}

/** Maps a domain status to a colored badge (prototype's admin `ABadge`). */
export function StatusBadge({ status, children }) {
  const s = STATUS_MAP[status] || STATUS_MAP.confirmed
  return (
    <Badge color={s.color} bg={s.bg}>
      {children ?? s.label}
    </Badge>
  )
}

export default Badge
