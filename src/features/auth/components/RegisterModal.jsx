import { useEffect, useState } from 'react'

import { register, resendCode, verifyEmail } from '../api/authApi'

import styles from './authForm.module.css'
import PasswordStrength, { passwordScore } from './PasswordStrength'
import registerStyles from './RegisterModal.module.css'

import { CodeInput, Spinner, StepIndicator } from '@/shared/ui'

function RegisterModal({ onClose, onSuccess, onSwitchToLogin }) {
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({
    nickname: '',
    email: '',
    password: '',
    passwordConfirm: '',
    agree: false,
  })
  const [code, setCode] = useState(['', '', '', '', '', ''])
  const [countdown, setCountdown] = useState(60)
  const [codeError, setCodeError] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (step !== 2 || countdown <= 0) return
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [step, countdown])

  const passwordMismatch = form.passwordConfirm.length > 0 && form.password !== form.passwordConfirm

  const canProceedStep1 =
    form.nickname.trim().length >= 2 && // 後端 name: 2–50
    form.nickname.trim().length <= 50 &&
    /\S+@\S+\.\S+/.test(form.email) &&
    form.password.length >= 8 && // 後端 password: 8–72
    form.password.length <= 72 &&
    passwordScore(form.password) >= 2 &&
    form.password === form.passwordConfirm &&
    form.agree

  const goToVerify = async () => {
    if (!canProceedStep1) return
    setError('')
    setSubmitting(true)
    try {
      await register(form)
      setStep(2)
      setCountdown(60)
    } catch (err) {
      setError(err.message || '註冊失敗，請稍後再試')
    } finally {
      setSubmitting(false)
    }
  }

  const handleVerify = async (codeStr) => {
    setVerifying(true)
    setCodeError(false)
    try {
      // Pass the password so authApi can auto-login after verification
      // (the backend's verify endpoint doesn't issue tokens).
      await verifyEmail({ email: form.email, code: codeStr, password: form.password })
      setStep(3)
    } catch {
      setCodeError(true)
    } finally {
      setVerifying(false)
    }
  }

  const handleResend = async () => {
    if (countdown > 0) return
    try {
      await resendCode({ email: form.email })
    } finally {
      setCountdown(60)
      setCode(['', '', '', '', '', ''])
      setCodeError(false)
    }
  }

  // ── Step 1: account details ────────────────────────────────
  if (step === 1) {
    return (
      <div>
        <div className={styles.iconSm}>🎉</div>
        <div className={styles.title}>建立 FitSpace 帳號</div>
        <div className={styles.subtitle}>免費註冊，30 秒搞定</div>

        <StepIndicator step={1} total={3} />

        {/* Third-party register hidden until the backend OAuth flow is ready.
        <div className={styles.oauthStack}>
          <button type="button" className={styles.oauthBtn} onClick={onSuccess}>
            <span className={styles.oauthIcon}>🔵</span> 使用 Google 註冊
          </button>
          <button type="button" className={styles.oauthBtn} onClick={onSuccess}>
            <span className={styles.oauthIcon}>🍎</span> 使用 Apple ID 註冊
          </button>
        </div>

        <div className={styles.divider}>
          <div className={styles.dividerLine} />
          <span className={styles.dividerText}>或使用 Email</span>
          <div className={styles.dividerLine} />
        </div>
        */}

        <div className={styles.field}>
          <label className={styles.label} htmlFor="reg-nick">
            暱稱
          </label>
          <input
            id="reg-nick"
            className={styles.input}
            placeholder="王小明"
            value={form.nickname}
            onChange={(e) => setForm({ ...form, nickname: e.target.value })}
          />
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="reg-email">
            Email
          </label>
          <input
            id="reg-email"
            type="email"
            className={styles.input}
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="reg-pw">
            密碼
          </label>
          <input
            id="reg-pw"
            type="password"
            className={styles.input}
            placeholder="至少 8 字"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <PasswordStrength password={form.password} />
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="reg-pw-confirm">
            確認密碼
          </label>
          <input
            id="reg-pw-confirm"
            type="password"
            className={styles.input}
            placeholder="再次輸入密碼"
            value={form.passwordConfirm}
            onChange={(e) => setForm({ ...form, passwordConfirm: e.target.value })}
          />
          {passwordMismatch && <div className={styles.error}>兩次輸入的密碼不一致</div>}
        </div>

        <label className={styles.agree}>
          <input
            type="checkbox"
            checked={form.agree}
            onChange={(e) => setForm({ ...form, agree: e.target.checked })}
          />
          <span>
            我同意 <a className={styles.link}>服務條款</a> 與{' '}
            <a className={styles.link}>隱私權政策</a>
          </span>
        </label>

        {error && <div className={styles.error}>{error}</div>}

        <button
          type="button"
          className={styles.submit}
          disabled={!canProceedStep1 || submitting}
          onClick={goToVerify}
        >
          {submitting ? <Spinner size={14} color="#fff" /> : '下一步 → 寄送驗證信'}
        </button>

        <div className={styles.footnote}>
          已經有帳號？
          <a className={styles.link} onClick={onSwitchToLogin} role="button" tabIndex={0}>
            登入
          </a>
        </div>
      </div>
    )
  }

  // ── Step 2: verify email ───────────────────────────────────
  if (step === 2) {
    return (
      <div>
        <div className={styles.iconSm}>📧</div>
        <div className={styles.title}>驗證您的信箱</div>
        <div className={styles.subtitle} style={{ marginBottom: 4 }}>
          已寄送 6 位數驗證碼至
        </div>
        <div className={registerStyles.emailLine}>{form.email}</div>

        <StepIndicator step={2} total={3} />

        <CodeInput
          value={code}
          error={codeError}
          onChange={(c) => {
            setCode(c)
            setCodeError(false)
          }}
          onComplete={handleVerify}
        />

        {codeError && <div className={registerStyles.codeError}>✕ 驗證碼錯誤，請重新輸入</div>}

        {verifying && (
          <div className={registerStyles.verifying}>
            <Spinner size={14} /> 正在驗證…
          </div>
        )}

        <div className={registerStyles.resend}>
          沒收到信件？
          {countdown > 0 ? (
            <span className={registerStyles.resendWait}>{countdown} 秒後可重新發送</span>
          ) : (
            <a className={styles.link} onClick={handleResend} role="button" tabIndex={0}>
              重新發送
            </a>
          )}
        </div>
        <div className={registerStyles.hint}>
          請檢查垃圾郵件匣或{' '}
          <a
            className={registerStyles.changeEmail}
            onClick={() => setStep(1)}
            role="button"
            tabIndex={0}
          >
            更改信箱
          </a>
        </div>

        <button type="button" className={registerStyles.backBtn} onClick={() => setStep(1)}>
          ← 返回上一步
        </button>
      </div>
    )
  }

  // ── Step 3: success ────────────────────────────────────────
  return (
    <div className={registerStyles.success}>
      <div className={registerStyles.successBadge}>
        <div className={registerStyles.successPulse} />
        <span className={registerStyles.successCheck}>✅</span>
      </div>
      <div className={registerStyles.successTitle}>歡迎加入 FitSpace！</div>
      <div className={registerStyles.successSub}>
        哈囉 <strong>{form.nickname}</strong>，您的帳號已成功建立
        <br />
        即將為您開啟預約功能…
      </div>

      <div className={registerStyles.perk}>
        <div className={registerStyles.perkTitle}>🎁 新會員專屬</div>
        <div className={registerStyles.perkBody}>
          · 首次預約場地 <strong>NT$50 折扣</strong>
          <br />· 課程體驗券 1 張（可體驗任一團課）
        </div>
      </div>

      <button type="button" className={styles.submit} onClick={onSuccess}>
        開始預約 →
      </button>
    </div>
  )
}

export default RegisterModal
