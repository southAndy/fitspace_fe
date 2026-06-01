import styles from './venueModals.module.css'

import { Button } from '@/shared/ui'

/**
 * Shown when a booking comes back 409 (someone else grabbed the slot).
 * `alternatives` are computed by the booking flow: same venue ±2h and other
 * same-category venues at the same hour. Clicking one books it directly.
 */
function ConflictModal({ alternatives = [], onBookAlternative, onRetry, onClose }) {
  return (
    <div className={styles.conflictWrap}>
      <div className={styles.conflictIcon}>
        <div className={styles.conflictPulse} />
        <span className={styles.conflictBolt}>⚡</span>
      </div>
      <div className={styles.conflictTitle}>時段已被搶先預約</div>
      <div className={styles.conflictSub}>
        您剛確認時，另一位使用者同時完成了這個時段的預約。
        <br />
        以下是系統找到的替代方案：
      </div>

      {alternatives.length > 0 ? (
        <div className={styles.altList}>
          {alternatives.map((alt, i) => (
            <button
              key={i}
              type="button"
              className={styles.altItem}
              onClick={() => onBookAlternative(alt)}
            >
              <div>
                <div className={styles.altLabel}>{alt.label}</div>
                <div className={styles.altSub}>{alt.sublabel}</div>
              </div>
              <span className={styles.altCta}>立即預約 →</span>
            </button>
          ))}
        </div>
      ) : (
        <div className={styles.altEmpty}>目前附近時段均已額滿，建議改選其他日期</div>
      )}

      <div className={styles.actionsCenter}>
        <Button variant="ghost" onClick={onClose}>
          關閉
        </Button>
        <Button variant="secondary" onClick={onRetry}>
          回到日曆重選
        </Button>
      </div>
    </div>
  )
}

export default ConflictModal
