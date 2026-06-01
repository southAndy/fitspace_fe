import Button from '../Button/Button'

import styles from './SuccessModal.module.css'

/** Generic success confirmation modal body. */
function SuccessModal({ title, subtitle, emoji = '🎉', onClose }) {
  return (
    <div className={styles.wrap}>
      <div className={styles.emoji}>{emoji}</div>
      <div className={styles.title}>{title}</div>
      {subtitle && <div className={styles.sub}>{subtitle}</div>}
      <Button onClick={onClose}>完成</Button>
    </div>
  )
}

export default SuccessModal
