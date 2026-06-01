import styles from './Avatar.module.css'

/** Circular avatar showing initials. variant: accent (default) | gradient */
function Avatar({ children, size = 32, variant = 'accent' }) {
  return (
    <div
      className={`${styles.avatar} ${styles[variant]}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.4) }}
    >
      {children}
    </div>
  )
}

export default Avatar
