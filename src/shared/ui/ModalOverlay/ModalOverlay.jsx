import styles from './ModalOverlay.module.css'

/** Backdrop + centered card with entrance animation. Click outside closes. */
function ModalOverlay({ children, onClose, maxWidth = 440 }) {
  return (
    <div className={styles.overlay} onClick={onClose} role="presentation">
      <div className={styles.card} style={{ maxWidth }} onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  )
}

export default ModalOverlay
