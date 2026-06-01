import styles from './Button.module.css'

/**
 * Unified button — merges the prototype's member `Btn` and admin `ABtn`.
 * variants: primary | secondary | danger | ghost | success
 * sizes: sm | md | lg
 */
function Button({ children, variant = 'primary', size = 'md', type = 'button', ...rest }) {
  return (
    <button type={type} className={`${styles.btn} ${styles[variant]} ${styles[size]}`} {...rest}>
      {children}
    </button>
  )
}

export default Button
