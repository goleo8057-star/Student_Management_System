import { useEffect, useState } from 'react'
import { ArrowRight, Building2, CheckCircle2 } from 'lucide-react'
import { apiRequest } from '../api/apiClient'

const emptyProfile = {
  collegeName: '',
  collegeCode: '',
  contactEmail: '',
  phone: '',
  website: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
}

const fields = [
  ['collegeName', 'College name', true],
  ['collegeCode', 'College code', false],
  ['contactEmail', 'Official contact email', true],
  ['phone', 'Phone number', true],
  ['website', 'Website', false],
  ['addressLine1', 'Address line 1', true],
  ['addressLine2', 'Address line 2', false],
  ['city', 'City', true],
  ['state', 'State / province', true],
  ['postalCode', 'Postal code', true],
  ['country', 'Country', true],
]

function fromProfile(profile) {
  if (!profile) return emptyProfile
  return Object.fromEntries(fields.map(([field]) => {
    const column = field.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`)
    return [field, profile[column] ?? emptyProfile[field]]
  }))
}

export default function CollegeProfilePage({ profile, onSaved }) {
  const [values, setValues] = useState(() => fromProfile(profile))
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => setValues(fromProfile(profile)), [profile])

  async function submit(event) {
    event.preventDefault()
    setError('')
    setSaving(true)
    try {
      const saved = await apiRequest('/college-profile', {
        method: 'PUT',
        body: JSON.stringify(values),
      })
      onSaved(saved)
    } catch (requestError) {
      setError(requestError.message || 'Unable to save the college profile.')
    } finally {
      setSaving(false)
    }
  }

  return <div className="access-page">
    <div className="module-title-row"><div><span className="kicker">WORKSPACE / COLLEGE PROFILE</span><h1>{profile ? 'College details' : 'Set up your college'}</h1><p>These details identify your CampusFlow workspace and can be updated by the administrator.</p></div></div>
    {!profile && <div className="setup-callout"><span><Building2 size={20}/></span><div><b>One college, one workspace</b><p>Complete this one-time setup before inviting teachers, staff, and students.</p></div></div>}
    {profile && <div className="setup-callout success"><span><CheckCircle2 size={20}/></span><div><b>College profile is active</b><p>Account invitations will be associated with these college details.</p></div></div>}
    <form className="panel access-form" onSubmit={submit}>
      <div className="form-grid access-fields">
        {fields.map(([name, label, required]) => <label className="form-field" key={name}>
          <span>{label}{required ? ' *' : ''}</span>
          <input
            type={name === 'contactEmail' ? 'email' : name === 'website' ? 'url' : 'text'}
            value={values[name]}
            onChange={event => setValues(current => ({ ...current, [name]: event.target.value }))}
            required={required}
            maxLength={name === 'collegeName' ? 150 : 255}
          />
        </label>)}
      </div>
      {error && <p className="access-error" role="alert">{error}</p>}
      <div className="modal-actions"><button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Saving…' : profile ? 'Save college details' : 'Finish setup'} <ArrowRight size={15}/></button></div>
    </form>
  </div>
}
