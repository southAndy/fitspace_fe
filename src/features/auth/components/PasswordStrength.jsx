import styles from './PasswordStrength.module.css'

const CHECKS = [
  { test: (p) => p.length >= 8, label: '至少 8 個字元' },
  { test: (p) => /[A-Z]/.test(p), label: '包含大寫字母' },
  { test: (p) => /[0-9]/.test(p), label: '包含數字' },
]

const LABELS = ['', '弱', '中', '強']
const COLORS = ['var(--color-border)', 'var(--color-danger)', '#f59e0b', '#10b981']

/** Live password strength meter + checklist. Returns null when empty. */
function PasswordStrength({ password }) {
  if (!password) return null
  const results = CHECKS.map((c) => c.test(password))
  const passed = results.filter(Boolean).length

  return (
    <div className={styles.wrap}>
      <div className={styles.bars}>
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className={styles.bar}
            style={{ background: i <= passed ? COLORS[passed] : 'var(--color-border)' }}
          />
        ))}
      </div>
      <div className={styles.strengthLabel}>
        <span>密碼強度：</span>
        <span style={{ color: COLORS[passed], fontWeight: 600 }}>{LABELS[passed]}</span>
      </div>
      <div className={styles.checks}>
        {CHECKS.map((c, i) => (
          <div
            key={c.label}
            className={styles.check}
            style={{ color: results[i] ? 'var(--color-success)' : 'var(--color-faint)' }}
          >
            <span className={styles.checkMark}>{results[i] ? '✓' : '○'}</span>
            <span>{c.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function passwordScore(password) {
  return CHECKS.filter((c) => c.test(password)).length
}

export default PasswordStrength
