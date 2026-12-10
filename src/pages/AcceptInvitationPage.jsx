import { useState } from 'react'
import { ArrowLeft, ArrowRight, GraduationCap, LockKeyhole, ShieldCheck } from 'lucide-react'
import { apiRequest } from '../api/apiClient'

export default function AcceptInvitationPage({ token, onComplete, onHome }) {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setError('')
    if (password !== confirmPassword) {
      setError('The passwords do not match.')
      return
    }
    setSubmitting(true)
    try {
      await apiRequest('/auth/accept-invitation', {
        method: 'POST',
        body: JSON.stringify({ token, password }),
      })
      setDone(true)
    } catch (requestError) {
      setError(requestError.message || 'Unable to accept this invitation.')
    } finally {
      setSubmitting(false)
    }
  }

  return <main className="invite-page">
    <section className="invite-card">
      <button className="login-back invite-back" onClick={onHome}><ArrowLeft size={16}/> CampusFlow home</button>
      <div className="invite-mark"><GraduationCap size={24}/></div>
      <span className="login-kicker">CAMPUSFLOW · SECURE ACCESS</span>
      {done ? <>
        <h1>Your account is ready.</h1>
        <p className="login-description">Your invitation has been accepted. Sign in with the email address that received this invite and your new password.</p>
        <button className="btn btn-primary login-submit" onClick={onComplete}>Continue to sign in <ArrowRight size={16}/></button>
      </> : <>
        <h1>Join your campus.</h1>
        <p className="login-description">Create a strong password to activate the account prepared for you by your college administrator.</p>
        <form className="login-form" onSubmit={submit}>
          <label className="login-field"><span>Password</span><span className="login-input-wrap"><LockKeyhole size={17}/><input type="password" autoComplete="new-password" value={password} onChange={event => setPassword(event.target.value)} minLength={12} maxLength={128} required/></span><small>Use 12 to 128 characters.</small></label>
          <label className="login-field"><span>Confirm password</span><span className="login-input-wrap"><ShieldCheck size={17}/><input type="password" autoComplete="new-password" value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} minLength={12} maxLength={128} required/></span></label>
          {error && <p className="login-error" role="alert">{error}</p>}
          <button className="btn btn-primary login-submit" type="submit" disabled={submitting}>{submitting ? 'Activating…' : 'Accept invitation'} {!submitting && <ArrowRight size={16}/>}</button>
        </form>
      </>}
    </section>
  </main>
}
