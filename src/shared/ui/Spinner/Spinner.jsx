import styles from './Spinner.module.css'

/** Small inline loading spinner. */
function Spinner({ size = 14, color = 'var(--color-accent)' }) {
  return (
    <span className={styles.spinner} style={{ width: size, height: size, borderTopColor: color }} />
  )
}

export default Spinner
