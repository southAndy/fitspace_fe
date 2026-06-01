import styles from './SegmentedControl.module.css'

/**
 * Segmented filter control (prototype's class filter + admin bookings filter).
 * options: [{ value, label }]
 */
function SegmentedControl({ value, onChange, options }) {
  return (
    <div className={styles.group}>
      {options.map((opt) => (
        <button
          key={String(opt.value)}
          type="button"
          className={`${styles.item} ${value === opt.value ? styles.active : ''}`}
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}

export default SegmentedControl
