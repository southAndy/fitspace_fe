import { useState } from 'react'

import { login } from '../api/authApi'

import styles from './authForm.module.css'

import { Spinner } from '@/shared/ui'

const CONTEXT_MSG = {
  venue: '登入後即可預約這個時段',
  class: '登入後即可報名或加入候補',
  top: '歡迎回來！',
  banner: '一鍵登入，立即開始預約',
}

function LoginModal({ context, onClose, onSuccess, onSwitchToRegister }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login({ email, password })
      onSuccess?.()
    } catch (err) {
      if (err.status === 401) setError('帳號或密碼錯誤')
      else if (err.status === 403) setError('Email 尚未驗證，請先完成信箱驗證')
      else setError(err.message || '登入失敗，請稍後再試')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className={styles.icon}>🔓</div>
      <div className={styles.title}>登入 FitSpace</div>
      <div className={styles.subtitle}>{CONTEXT_MSG[context] || '登入 FitSpace'}</div>

      {/* Third-party login hidden until the backend OAuth flow is ready.
      <div className={styles.oauthStack}>
        <button type="button" className={styles.oauthBtn} onClick={onSuccess}>
          <span className={styles.oauthIcon}>🔵</span> 使用 Google 登入
        </button>
        <button type="button" className={styles.oauthBtn} onClick={onSuccess}>
          <span className={styles.oauthIcon}>🍎</span> 使用 Apple ID 登入
        </button>
      </div>

      <div className={styles.divider}>
        <div className={styles.dividerLine} />
        <span className={styles.dividerText}>或</span>
        <div className={styles.dividerLine} />
      </div>
      */}

      <form onSubmit={submit}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="login-email">
            Email
          </label>
          <input
            id="login-email"
            type="email"
            className={styles.input}
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className={styles.field} style={{ marginBottom: 16 }}>
          <label className={styles.label} htmlFor="login-password">
            密碼
          </label>
          <input
            id="login-password"
            type="password"
            className={styles.input}
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        {error && <div className={styles.error}>{error}</div>}

        <button type="submit" className={styles.submit} disabled={loading}>
          {loading ? <Spinner size={14} color="#fff" /> : '登入'}
        </button>
      </form>

      <div className={styles.footnote}>
        還沒有帳號？
        <a className={styles.link} onClick={onSwitchToRegister} role="button" tabIndex={0}>
          免費註冊
        </a>
      </div>
      <div className={styles.dismiss}>
        <button type="button" className={styles.dismissBtn} onClick={onClose}>
          稍後再說
        </button>
      </div>
    </div>
  )
}

export default LoginModal
