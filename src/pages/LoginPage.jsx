import { useState } from 'react'
import { ArrowLeft, ArrowRight, GraduationCap, KeyRound, LockKeyhole, Mail, ShieldCheck } from 'lucide-react'

export default function LoginPage({ onLogin, onHome }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    const displayName = email.split('@')[0].replace(/[._-]+/g, ' ').trim() || 'Local Administrator'
    onLogin('local-workspace', { fullName: displayName, role: 'admin', email })
  }

  return <main className="login-page">
    <section className="login-aside">
      <button className="login-back" onClick={onHome}><ArrowLeft size={16}/> Back to home</button>
      <div className="login-aside-content">
        <div className="login-emblem"><GraduationCap size={27}/></div>
        <span className="landing-eyebrow">ACCESS, IN GOOD FLOW</span>
        <h1>Back to your<br/><em>campus rhythm.</em></h1>
        <p>Your people, progress, and campus services are ready to explore in this browser.</p>
      </div>
      <div className="login-security-art" aria-hidden="true">
        <div className="login-art-orbit"/>
        <span className="login-art-node login-art-node-cap"><GraduationCap size={19}/></span>
        <span className="login-art-node login-art-node-book"><KeyRound size={17}/></span>
        <span className="login-art-node login-art-node-shield"><ShieldCheck size={18}/></span>
        <div className="login-art-label"><span><ShieldCheck size={17}/></span><div><b>Browser workspace</b><small>Stored on this device</small></div><i/></div>
      </div>
      <span className="login-aside-footer">CAMPUSFLOW · LOCAL PREVIEW</span>
    </section>

    <section className="login-main">
      <div className="login-card">
        <a className="public-brand login-brand" href="/" onClick={event => { event.preventDefault(); onHome() }}>
          <span className="public-brand-mark">C</span>
          <span><b>CampusFlow</b><small>STUDENT MANAGEMENT</small></span>
        </a>
          <span className="login-kicker">BROWSER WORKSPACE</span>
        <h2>Your campus, ready.</h2>
        <p className="login-description">Enter an email and password to open this browser’s workspace. Records are stored in this browser and are not synced to other devices.</p>

        <form className="login-form" onSubmit={handleSubmit}>
          <label className="login-field">
            <span>Email address</span>
            <span className="login-input-wrap"><Mail size={17}/><input type="email" name="email" autoComplete="username" placeholder="you@college.edu" value={email} onChange={event => setEmail(event.target.value)} required/></span>
          </label>
          <label className="login-field">
            <span>Password</span>
            <span className="login-input-wrap"><LockKeyhole size={17}/><input type="password" name="password" autoComplete="current-password" placeholder="Enter your password" value={password} onChange={event => setPassword(event.target.value)} required/></span>
          </label>
          <button className="btn btn-primary login-submit" type="submit">
            Open workspace <ArrowRight size={16}/>
          </button>
        </form>

        <p className="login-security"><ShieldCheck size={16}/>This is a local preview login, not a secure account system.</p>
      </div>
    </section>
  </main>
}
