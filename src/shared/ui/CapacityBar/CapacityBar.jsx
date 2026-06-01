import styles from './CapacityBar.module.css'

/**
 * Enrollment progress bar (class card + admin class management).
 * Color shifts: full → red, >75% → amber, else `color`.
 */
function CapacityBar({ enrolled, capacity, color = 'var(--color-accent)', height = 5 }) {
  const pct = capacity > 0 ? enrolled / capacity : 0
  const fill = pct >= 1 ? 'var(--color-danger)' : pct > 0.75 ? '#f59e0b' : color
  return (
    <div className={styles.track} style={{ height }}>
      <div
        className={styles.fill}
        style={{ width: `${Math.min(pct * 100, 100)}%`, background: fill }}
      />
    </div>
  )
}

export default CapacityBar
