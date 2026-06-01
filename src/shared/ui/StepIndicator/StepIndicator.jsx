import styles from './StepIndicator.module.css'

/** 1→2→3 stepper for multi-step flows (register). */
function StepIndicator({ step, total }) {
  return (
    <div className={styles.wrap}>
      {Array.from({ length: total }, (_, i) => i + 1).map((n) => {
        const done = n < step
        const active = n === step
        const cls = done ? styles.done : active ? styles.active : styles.idle
        return (
          <div key={n} className={styles.segment}>
            <div className={`${styles.dot} ${cls}`}>{done ? '✓' : n}</div>
            {n < total && <div className={`${styles.line} ${done ? styles.lineDone : ''}`} />}
          </div>
        )
      })}
    </div>
  )
}

export default StepIndicator
