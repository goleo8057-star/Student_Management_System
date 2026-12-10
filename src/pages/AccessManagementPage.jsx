import { useEffect, useState } from 'react'
import { Copy, Link2, MailPlus, RefreshCw, ShieldCheck, UserRound, X } from 'lucide-react'
import { apiRequest } from '../api/apiClient'
import { isSeedMode } from '../services/dataService'

const roles = [
  { value: 'teacher', label: 'Teacher', description: 'Academic modules and teaching records' },
  { value: 'staff', label: 'Staff', description: 'Campus operations and student services' },
  { value: 'student', label: 'Student', description: 'Personal academic and campus records' },
]

export default function AccessManagementPage({ students, onProfile, currentRole = 'admin' }) {
  const localMode = isSeedMode()
  const [users, setUsers] = useState([])
  const [invitations, setInvitations] = useState([])
  const [email, setEmail] = useState('')
  const [fullName, setFullName] = useState('')
  const canManageCollege = currentRole === 'admin'
  const availableRoles = roles.filter(item => canManageCollege ? ['staff', 'student'].includes(item.value) : item.value === 'teacher')
  const [role, setRole] = useState(currentRole === 'admin' ? 'staff' : 'teacher')
  const [studentId, setStudentId] = useState('')
  const [createdInvite, setCreatedInvite] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  async function refresh() {
    if (localMode) {
      setLoading(false)
      return
    }
    setLoading(true)
    setError('')
    try {
      const [nextUsers, nextInvitations] = await Promise.all([
        apiRequest('/users'),
        apiRequest('/invitations'),
      ])
      setUsers(nextUsers)
      setInvitations(nextInvitations)
    } catch (requestError) {
      setError(requestError.message || 'Unable to load account access.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { refresh() }, [])

  async function createInvitation(event) {
    event.preventDefault()
    setError('')
    setCreatedInvite(null)
    setSubmitting(true)
    try {
      const invite = await apiRequest('/invitations', {
        method: 'POST',
        body: JSON.stringify({ email, fullName, role, studentId: role === 'student' ? studentId : null }),
      })
      setCreatedInvite(invite)
      setEmail('')
      setFullName('')
      setStudentId('')
      await refresh()
    } catch (requestError) {
      setError(requestError.message || 'Unable to create the invitation.')
    } finally {
      setSubmitting(false)
    }
  }

  async function revokeInvitation(id) {
    setError('')
    try {
      await apiRequest(`/invitations/${encodeURIComponent(id)}`, { method: 'DELETE' })
      setInvitations(current => current.filter(invitation => invitation.id !== id))
    } catch (requestError) {
      setError(requestError.message || 'Unable to revoke the invitation.')
    }
  }

  async function toggleUser(user) {
    const status = user.status === 'active' ? 'disabled' : 'active'
    setError('')
    try {
      await apiRequest(`/users/${encodeURIComponent(user.id)}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      })
      setUsers(current => current.map(item => item.id === user.id ? { ...item, status } : item))
    } catch (requestError) {
      setError(requestError.message || 'Unable to update account access.')
    }
  }

  async function copyInvitation() {
    try {
      await navigator.clipboard.writeText(createdInvite.invitationUrl)
      setCreatedInvite(current => ({ ...current, copied: true }))
    } catch {
      setError('Copy was blocked by the browser. Select and copy the invitation link manually.')
    }
  }

  if (localMode) return <div className="access-page">
    <div className="module-title-row"><div><span className="kicker">WORKSPACE / ACCESS</span><h1>People & permissions</h1><p>Set up delegated staff and teacher access for your college.</p></div></div>
    <div className="setup-callout access-local-warning"><span><ShieldCheck size={20}/></span><div><b>Connect the API to create accounts</b><p>The current browser storage mode is for previewing records. It cannot create secure staff or teacher accounts. Switch to API mode and start the backend to enable invitations.</p></div></div>
    <section className="panel access-local-steps"><div className="panel-heading"><div><span className="section-kicker">ENABLE ACCESS MANAGEMENT</span><h2>Connect your college workspace</h2></div></div><ol><li>Set <code>VITE_ENABLE_SEED_DATA=false</code> in <code>.env.local</code>.</li><li>Configure MySQL, the administrator account, and TOTP in <code>server/.env</code>.</li><li>Apply <code>database/access_schema.sql</code> after the base database schema.</li><li>Restart the frontend and backend, then sign in with the configured administrator account.</li></ol><p>The invitation flow will then appear here: administrators invite staff; staff invite teachers.</p></section>
  </div>

  return <div className="access-page">
    <div className="module-title-row"><div><span className="kicker">WORKSPACE / ACCESS</span><h1>People & permissions</h1><p>{canManageCollege?'Invite campus staff and students, then let staff invite teachers.':'Invite teachers for your academic team and manage the invitations you created.'}</p></div><button className="btn btn-light" onClick={refresh} disabled={loading}><RefreshCw size={15}/> Refresh</button></div>
    <div className="setup-callout"><span><ShieldCheck size={20}/></span><div><b>{canManageCollege?'College-led access':'Teacher access for your team'}</b><p>{canManageCollege?'College administrators invite staff and students. Staff members invite teachers. Private links expire after 72 hours and can be used once.':'Your college administrator invited you as staff. You can invite teachers, and only you can view or revoke your own pending teacher invitations.'}</p></div>{canManageCollege&&<button className="text-action" onClick={onProfile}>College details</button>}</div>
    <div className="access-hierarchy" aria-label="Account invitation hierarchy"><div><i>1</i><span><b>College administrator</b><small>Invites staff and students</small></span></div><span className="hierarchy-arrow">→</span><div><i>2</i><span><b>Staff</b><small>Invites teachers</small></span></div><span className="hierarchy-arrow">→</span><div><i>3</i><span><b>Teacher</b><small>Uses teaching workspace</small></span></div></div>
    <div className="access-columns">
      <section className="panel access-panel">
        <div className="access-heading"><span className="access-icon"><MailPlus size={19}/></span><div><h2>Create an invitation</h2><p>Share the private link with the person you invite.</p></div></div>
        <form className="access-form" onSubmit={createInvitation}>
          <div className="form-grid">
            <label className="form-field"><span>Full name</span><input value={fullName} onChange={event => setFullName(event.target.value)} minLength={2} maxLength={120} required/></label>
            <label className="form-field"><span>Email address</span><input type="email" value={email} onChange={event => setEmail(event.target.value)} required/></label>
          <label className="form-field"><span>Campus role</span><select value={role} onChange={event => { setRole(event.target.value); setStudentId('') }}>{availableRoles.map(item => <option key={item.value} value={item.value}>{item.label} — {item.description}</option>)}</select></label>
            {role === 'student' && <label className="form-field"><span>Link student record</span><select value={studentId} onChange={event => setStudentId(event.target.value)} required><option value="">Choose a student</option>{students.map(student => <option key={student.student_id} value={student.student_id}>{student.name} · #{student.student_id}</option>)}</select></label>}
          </div>
          {error && <p className="access-error" role="alert">{error}</p>}
          <button className="btn btn-primary" type="submit" disabled={submitting}>{submitting ? 'Creating…' : 'Create one-time invite'} <Link2 size={15}/></button>
        </form>
        {createdInvite && <div className="invite-created"><div><b>Invite ready for {createdInvite.fullName}</b><small>Expires {new Date(createdInvite.expiresAt).toLocaleString()}</small></div><div className="invite-link-row"><input readOnly value={createdInvite.invitationUrl} aria-label="Invitation link"/><button className="btn btn-light btn-sm" onClick={copyInvitation}><Copy size={14}/>{createdInvite.copied ? 'Copied' : 'Copy link'}</button></div><p>Only the recipient should receive this private link.</p></div>}
      </section>
      <section className="panel access-panel">
        <div className="access-heading"><span className="access-icon"><UserRound size={19}/></span><div><h2>Role guide</h2><p>Access is enforced on the API, not only hidden in the interface.</p></div></div>
        <div className="role-guide">{(canManageCollege?roles:roles.filter(item=>item.value==='teacher')).map(item => <div key={item.value}><span className={`role-dot ${item.value}`}/><div><b>{item.label}</b><small>{item.description}</small></div></div>)}</div>
      </section>
    </div>
    <section className="panel access-list-panel">
      <div className="panel-heading"><div><span className="section-kicker">ACCOUNT DIRECTORY</span><h2>Active accounts</h2><p>Disable access when a person leaves your college.</p></div></div>
      {loading ? <p className="access-empty">Loading account access…</p> : users.length ? <div className="access-table-wrap"><table className="access-table"><thead><tr><th>PERSON</th><th>ROLE</th><th>STATUS</th>{canManageCollege&&<th>ACTION</th>}</tr></thead><tbody>{users.map(user => <tr key={user.id || user.email}><td><b>{user.fullName}</b><small>{user.email}</small></td><td><span className={`access-role ${user.role}`}>{user.role}</span></td><td><span className={`access-status ${user.status}`}>{user.status}</span></td>{canManageCollege&&<td>{user.id ? <button className="btn btn-light btn-sm" onClick={() => toggleUser(user)}>{user.status === 'active' ? 'Disable access' : 'Enable access'}</button> : <span className="directory-note">Environment account</span>}</td>}</tr>)}</tbody></table></div> : <p className="access-empty">{canManageCollege?'No accounts have been created yet.':'No teacher accounts have been invited by you yet.'}</p>}
    </section>
    <section className="panel access-list-panel">
      <div className="panel-heading"><div><span className="section-kicker">PENDING</span><h2>Open invitations</h2></div></div>
      {invitations.length ? <div className="pending-invites">{invitations.map(invite => <div key={invite.id}><div><b>{invite.fullName}</b><small>{invite.email} · {invite.role} · expires {new Date(invite.expiresAt).toLocaleDateString()}</small></div><button className="icon-btn" title="Revoke invitation" aria-label={`Revoke invitation for ${invite.email}`} onClick={() => revokeInvitation(invite.id)}><X size={15}/></button></div>)}</div> : <p className="access-empty">No pending invitations.</p>}
    </section>
  </div>
}
