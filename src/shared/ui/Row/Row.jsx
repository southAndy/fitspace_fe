import styles from './Row.module.css'

/** label/value pair used inside detail panels of modals. */
function Row({ label, value }) {
  return (
    <div className={styles.row}>
      <span className={styles.label}>{label}</span>
      <span className={styles.value}>{value}</span>
    </div>
  )
}

export default Row
