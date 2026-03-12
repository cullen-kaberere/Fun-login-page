'use client'
import { useState } from 'react'
import styles from '../styles/LoginForm.module.css'

export default function LoginForm({ onStateChange }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(false)

  function handleEmailFocus() { onStateChange('email') }
  function handlePasswordFocus() { onStateChange('password') }
  function handleBlur() { onStateChange('idle') }

  function togglePassword() {
    const next = !showPassword
    setShowPassword(next)
    onStateChange(next ? 'peek' : 'password')
  }

  function handleSubmit(e) {
    e.preventDefault()
    onStateChange('idle')
  }

  return (
    <div className={styles.card}>

      {/* Top diamond icon */}
      <div className={styles.diamond}>✦</div>

      <h1 className={styles.title}>Welcome back!</h1>
      <p className={styles.subtitle}>Please enter your details</p>

      <form onSubmit={handleSubmit} className={styles.form}>

        {/* Email */}
        <div className={styles.field}>
          <label className={styles.label}>Email</label>
          <input
            type="email"
            className={styles.input}
            placeholder="Enter your email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            onFocus={handleEmailFocus}
            onBlur={handleBlur}
          />
        </div>

        {/* Password */}
        <div className={styles.field}>
          <label className={styles.label}>Password</label>
          <div className={styles.passwordWrapper}>
            <input
              type={showPassword ? 'text' : 'password'}
              className={styles.input}
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              onFocus={handlePasswordFocus}
              onBlur={handleBlur}
            />
            <button
              type="button"
              className={styles.eyeBtn}
              onClick={togglePassword}
              tabIndex={-1}
            >
              {showPassword ? (
                // Eye open SVG
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#888" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
              ) : (
                // Eye closed SVG
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#888" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                  <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                  <line x1="1" y1="1" x2="23" y2="23"/>
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Remember + Forgot */}
        <div className={styles.row}>
          <label className={styles.checkLabel}>
            <input
              type="checkbox"
              checked={remember}
              onChange={e => setRemember(e.target.checked)}
              className={styles.checkbox}
            />
            Remember for 30 days
          </label>
          <a href="#" className={styles.forgot}>Forgot password?</a>
        </div>

        {/* Log In */}
        <button type="submit" className={styles.loginBtn}>
          Log In
        </button>

        {/* Google */}
        <button type="button" className={styles.googleBtn}>
          <svg width="18" height="18" viewBox="0 0 48 48">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
          </svg>
          Log in with Google
        </button>

      </form>

      <p className={styles.footer}>
        Don't have an account? <a href="#" className={styles.signUp}>Sign Up</a>
      </p>

    </div>
  )
}