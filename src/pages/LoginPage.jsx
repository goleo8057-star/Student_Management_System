import { useState } from 'react'
import { ArrowLeft, ArrowRight, GraduationCap, KeyRound, LockKeyhole, Mail, ShieldCheck } from 'lucide-react'
import { apiRequest } from '../api/apiClient'
import { isSeedMode } from '../services/dataService'

const loginEndpoint = import.meta.env.VITE_AUTH_LOGIN_ENDPOINT || '/auth/login'

export default function LoginPage({ onLogin, onHome }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const localMode = isSeedMode()

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      if (localMode) {
        onLogin('seed-mode', { fullName: 'Local Administrator', role: 'admin', email })
        return
      }

      const response = await apiRequest(loginEndpoint, {
        method: 'POST',
        body: JSON.stringify({ email, password, code }),
      })
      const token = response?.accessToken || response?.access_token || response?.token
      if (typeof token !== 'string' || !token) {
        throw new Error('The login response did not include an access token.')
      }
      if (!response?.user || typeof response.user.role !== 'string') {
        throw new Error('The login response did not include account details.')
      }
      onLogin(token, response.user)
    } catch (loginError) {
      setError(loginError.message || 'Unable to sign in. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return <main className="login-page">
    <section className="login-aside">
      <button className="login-back" onClick={onHome}><ArrowLeft size={16}/> Back to home</button>
      <div className="login-aside-content">
        <div className="login-emblem"><GraduationCap size={27}/></div>
        <span className="landing-eyebrow">ACCESS, IN GOOD FLOW</span>
        <h1>Back to your<br/><em>campus rhythm.</em></h1>
        <p>Your people, progress, and campus services are waiting in one secure workspace.</p>
      </div>
      <div className="login-security-art" aria-hidden="true">
        <div className="login-art-orbit"/>
        <span className="login-art-node login-art-node-cap"><GraduationCap size={19}/></span>
        <span className="login-art-node login-art-node-book"><KeyRound size={17}/></span>
        <span className="login-art-node login-art-node-shield"><ShieldCheck size={18}/></span>
        <div className="login-art-label"><span><ShieldCheck size={17}/></span><div><b>{localMode ? 'Local workspace' : 'Protected access'}</b><small>{localMode ? 'Stored in this browser' : 'Password + authenticator'}</small></div><i/></div>
      </div>
      <span className="login-aside-footer">CAMPUSFLOW · SECURE WORKSPACE</span>
    </section>

    <section className="login-main">
      <div className="login-card">
        <a className="public-brand login-brand" href="/" onClick={event => { event.preventDefault(); onHome() }}>
          <span className="public-brand-mark">C</span>
          <span><b>CampusFlow</b><small>STUDENT MANAGEMENT</small></span>
        </a>
        <span className="login-kicker">{localMode ? 'LOCAL WORKSPACE' : 'SECURE SIGN IN'}</span>
        <h2>{localMode ? 'Your campus, ready.' : 'Welcome back.'}</h2>
        <p className="login-description">{localMode ? 'Local workspace mode is active. Enter any email and password to continue; changes stay in this browser.' : 'Invited team members sign in with email and password. College administrators also verify with their authenticator app.'}</p>

        <form className="login-form" onSubmit={handleSubmit}>
          <label className="login-field">
            <span>Email address</span>
            <span className="login-input-wrap"><Mail size={17}/><input type="email" name="email" autoComplete="username" placeholder="you@college.edu" value={email} onChange={event => setEmail(event.target.value)} required/></span>
          </label>
          <label className="login-field">
            <span>Password</span>
            <span className="login-input-wrap"><LockKeyhole size={17}/><input type="password" name="password" autoComplete="current-password" placeholder="Enter your password" value={password} onChange={event => setPassword(event.target.value)} required/></span>
          </label>
          {!localMode && <label className="login-field login-code-field">
            <span>Authenticator code <small>(administrators)</small></span>
            <span className="login-input-wrap"><KeyRound size={17}/><input type="text" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} placeholder="6-digit code, admins only" value={code} onChange={event => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))} aria-label="6-digit authenticator code, required for administrators"/></span>
            <small>Invited staff and students can leave this blank.</small>
          </label>}
          {error && <p className="login-error" role="alert">{error}</p>}
          <button className="btn btn-primary login-submit" type="submit" disabled={submitting}>
            {submitting ? 'Signing in…' : localMode ? 'Open workspace' : 'Verify & sign in'} {!submitting && <ArrowRight size={16}/>}
          </button>
        </form>

        <p className="login-security"><ShieldCheck size={16}/>{localMode ? 'Local access only; this mode does not verify a real account.' : 'Administrator access includes a time-based authenticator check.'}</p>
      </div>
    </section>
  </main>
}
