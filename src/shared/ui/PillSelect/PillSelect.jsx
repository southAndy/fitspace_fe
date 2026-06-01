import styles from './PillSelect.module.css'

/**
 * Rounded pill single-select (venue selector in member + admin).
 * options: [{ value, label }]
 */
function PillSelect({ value, onChange, options }) {
  return (
    <div className={styles.group}>
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          className={`${styles.pill} ${value === opt.value ? styles.active : ''}`}
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}

export default PillSelect
