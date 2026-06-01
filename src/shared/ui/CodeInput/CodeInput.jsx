import { useRef } from 'react'

import styles from './CodeInput.module.css'

/**
 * 6-digit OTP input. Auto-advances, supports Backspace/arrows and paste.
 * value: string[6]; onComplete fires when all 6 filled.
 */
function CodeInput({ value, onChange, onComplete, error = false }) {
  const refs = useRef([])

  const handleChange = (i, v) => {
    if (!/^[0-9]?$/.test(v)) return
    const next = [...value]
    next[i] = v
    onChange(next)
    if (v && i < 5) refs.current[i + 1]?.focus()
    if (i === 5 && v) {
      const code = next.join('')
      if (code.length === 6 && next.every((d) => d !== '')) onComplete?.(code)
    }
  }

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !value[i] && i > 0) refs.current[i - 1]?.focus()
    if (e.key === 'ArrowLeft' && i > 0) refs.current[i - 1]?.focus()
    if (e.key === 'ArrowRight' && i < 5) refs.current[i + 1]?.focus()
  }

  const handlePaste = (e) => {
    const text = (e.clipboardData?.getData('text') || '').replace(/\D/g, '').slice(0, 6)
    if (!text) return
    e.preventDefault()
    const next = text.split('').concat(Array(6 - text.length).fill(''))
    onChange(next)
    refs.current[Math.min(text.length, 5)]?.focus()
    if (text.length === 6) onComplete?.(text)
  }

  return (
    <div className={styles.group}>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <input
          key={i}
          ref={(el) => (refs.current[i] = el)}
          value={value[i] || ''}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={handlePaste}
          maxLength={1}
          inputMode="numeric"
          aria-label={`驗證碼第 ${i + 1} 位`}
          className={`${styles.box} ${value[i] ? styles.filled : ''} ${error ? styles.error : ''}`}
        />
      ))}
    </div>
  )
}

export default CodeInput
