import { useEffect, useMemo, useState } from 'react'
import { Bell, ChevronDown, CircleHelp, Menu } from 'lucide-react'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import ModulePage from './pages/ModulePage'
import NotFoundPage from './pages/NotFoundPage'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import CollegeProfilePage from './pages/CollegeProfilePage'
import AccessManagementPage from './pages/AccessManagementPage'
import AcceptInvitationPage from './pages/AcceptInvitationPage'
import { modules } from './data/modules'
import { getRoleModules, canManageModule } from './auth/permissions'
import { isSeedMode, listRecords, createRecord, updateRecord, deleteRecord, resetSeedData } from './services/dataService'
import { apiRequest } from './api/apiClient'

function getRouteName() {
  const path = window.location.pathname.replace(/^\/+|\/+$/g, '')
  if (!path) return 'Landing'
  if (path.toLowerCase() === 'login') return 'Login'
  if (path.toLowerCase() === 'dashboard') return 'Dashboard'
  if (path.toLowerCase() === 'college') return 'College'
  if (path.toLowerCase() === 'access') return 'Access'
  if (path.toLowerCase().startsWith('invite/')) return 'InviteAccept'
  const match = Object.keys(modules).find(name => name !== 'Dashboard' && name.toLowerCase() === decodeURIComponent(path).toLowerCase())
  return match || null
}

function isProtectedPage(page) {
  return page === 'Dashboard' || page === 'College' || page === 'Access'
    || Boolean(page && modules[page] && page !== 'Dashboard')
}

function getInitialPage() {
  const page = getRouteName()
  if (isProtectedPage(page) && !sessionStorage.getItem('campusflow_auth_token')) {
    window.history.replaceState({}, '', '/login')
    return 'Login'
  }
  return page
}

function getSavedUser() {
  try {
    const user = JSON.parse(sessionStorage.getItem('campusflow_user') || 'null')
    return user && typeof user.role === 'string' ? user : null
  } catch {
    return null
  }
}

function getSavedSidebarState() {
  try {
    return localStorage.getItem('campusflow_sidebar_collapsed') === 'true'
  } catch {
    return false
  }
}

export default function App() {
  const [active, setActive] = useState(getInitialPage)
  const [authenticated, setAuthenticated] = useState(() => Boolean(sessionStorage.getItem('campusflow_auth_token')))
  const [user, setUser] = useState(getSavedUser)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(getSavedSidebarState)
  const [data, setData] = useState({})
  const [loading, setLoading] = useState(() => Boolean(sessionStorage.getItem('campusflow_auth_token')))
  const [dataError, setDataError] = useState('')
  const [toast, setToast] = useState('')
  const [collegeProfile, setCollegeProfile] = useState(null)
  const role = user?.role || 'admin'
  const allowedModules = getRoleModules(role)
  const config = active && modules[active] ? modules[active] : null
  const visibleConfig = role === 'teacher' && active === 'Students' && config
    ? { ...config, fields: config.fields.filter(([field]) => ['student_id', 'name', 'dept_id'].includes(field)) }
    : config

  async function loadData() {
    if (!authenticated) return
    setLoading(true)
    setDataError('')
    try {
      if (!isSeedMode()) {
        const profile = await apiRequest('/college-profile')
        setCollegeProfile(profile)
        if (role === 'admin' && !profile) {
          window.history.replaceState({}, '', '/college')
          setActive('College')
          setData({})
          return
        }
      }
      const names = allowedModules.filter(name => name !== 'Dashboard' && modules[name]?.endpoint)
      const entries = await Promise.all(names.map(async name => [
        name,
        await listRecords(name, modules[name].endpoint),
      ]))
      setData(Object.fromEntries(entries))
    } catch (error) {
      if (error.status === 401) {
        sessionStorage.removeItem('campusflow_auth_token')
        sessionStorage.removeItem('campusflow_user')
        setAuthenticated(false)
        setUser(null)
        setActive('Login')
        window.history.replaceState({}, '', '/login')
      } else {
        setData({})
        setDataError(error.message || 'Unable to load campus data.')
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (authenticated) loadData()
    else {
      setData({})
      setCollegeProfile(null)
      setLoading(false)
    }
  }, [authenticated, user?.role])

  useEffect(() => {
    const onPopState = () => {
      const page = getRouteName()
      if (isProtectedPage(page) && !sessionStorage.getItem('campusflow_auth_token')) {
        window.history.replaceState({}, '', '/login')
        setActive('Login')
      } else {
        setActive(page)
      }
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    if (!authenticated) return
    const inaccessibleModule = Boolean(modules[active] && active !== 'Dashboard' && !allowedModules.includes(active))
    const inaccessibleSettings = (active === 'College' && role !== 'admin')
      || (active === 'Access' && !['admin', 'staff'].includes(role))
    if (inaccessibleModule || inaccessibleSettings) {
      window.history.replaceState({}, '', '/dashboard')
      setActive('Dashboard')
    }
  }, [active, authenticated, role])

  useEffect(() => {
    document.title = `${active === 'Landing' ? 'Welcome' : active || 'Page not found'} | CampusFlow`
  }, [active])

  function notify(message) {
    setToast(message)
    window.clearTimeout(window.__smsToast)
    window.__smsToast = window.setTimeout(() => setToast(''), 2600)
  }

  function navigateTo(page, path) {
    window.history.pushState({}, '', path)
    setActive(page)
    setSidebarOpen(false)
  }

  function navigate(name) {
    if (!authenticated) {
      navigateTo('Login', '/login')
      return
    }
    if (name === 'College') return navigateTo('College', '/college')
    if (name === 'Access') return navigateTo('Access', '/access')
    if (name === 'Dashboard') return navigateTo('Dashboard', '/dashboard')
    if (!allowedModules.includes(name)) {
      notify('Your account does not have access to that area.')
      return
    }
    navigateTo(name, `/${name.toLowerCase()}`)
  }

  function handleLogin(token, account) {
    const nextUser = account || { fullName: 'Campus Administrator', role: 'admin' }
    sessionStorage.setItem('campusflow_auth_token', token)
    sessionStorage.setItem('campusflow_user', JSON.stringify(nextUser))
    setUser(nextUser)
    setAuthenticated(true)
    navigateTo('Dashboard', '/dashboard')
  }

  function logout() {
    sessionStorage.removeItem('campusflow_auth_token')
    sessionStorage.removeItem('campusflow_user')
    setAuthenticated(false)
    setUser(null)
    setData({})
    navigateTo('Landing', '/')
  }

  function toggleSidebarCollapsed() {
    setSidebarCollapsed(current => {
      const next = !current
      try {
        localStorage.setItem('campusflow_sidebar_collapsed', String(next))
      } catch {
        // The sidebar preference is optional when browser storage is unavailable.
      }
      return next
    })
  }

  async function add(record) {
    try {
      const saved = await createRecord(active, record, config.endpoint)
      setData(previous => ({ ...previous, [active]: [...(previous[active] || []), saved || record] }))
      notify(isSeedMode() ? 'Record added locally.' : 'Record added.')
    } catch (error) {
      notify(error.message)
    }
  }

  async function edit(id, record) {
    try {
      const saved = await updateRecord(active, id, record, config.endpoint)
      const next = saved || record
      setData(previous => ({
        ...previous,
        [active]: (previous[active] || []).map(row =>
          String(row[config.fields[0][0]]) === String(id) ? next : row),
      }))
      notify(isSeedMode() ? 'Record updated locally.' : 'Record updated.')
    } catch (error) {
      notify(error.message)
    }
  }

  async function remove(id) {
    try {
      await deleteRecord(active, id, config.endpoint)
      setData(previous => ({
        ...previous,
        [active]: (previous[active] || []).filter(
          row => String(row[config.fields[0][0]]) !== String(id),
        ),
      }))
      notify(isSeedMode() ? 'Record deleted locally.' : 'Record deleted.')
    } catch (error) {
      notify(error.message)
    }
  }

  function reset() {
    if (isSeedMode() && window.confirm('Restore local records to their original values?')) {
      const next = resetSeedData()
      setData(next || {})
      notify('Local records restored.')
    }
  }

  const date = useMemo(() => new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date()), [])

  if (active === 'Landing') {
    return <LandingPage authenticated={authenticated} onLogin={() => navigateTo('Login', '/login')} onDashboard={() => navigate('Dashboard')} onLogout={logout}/>
  }
  if (active === 'Login') {
    return <LoginPage onLogin={handleLogin} onHome={() => navigateTo('Landing', '/')}/>
  }
  if (active === 'InviteAccept') {
    const token = window.location.pathname.split('/').filter(Boolean)[1] || ''
    return <AcceptInvitationPage token={token} onComplete={() => navigateTo('Login', '/login')} onHome={() => navigateTo('Landing', '/')}/>
  }
  if (!active) return <NotFoundPage/>
  if (!authenticated) {
    window.history.replaceState({}, '', '/login')
    return <LoginPage onLogin={handleLogin} onHome={() => navigateTo('Landing', '/')}/>
  }
  if (loading) return <div className="app-loading"><div className="loading-mark">C</div><div className="loading-spinner"/><p>Loading CampusFlow workspace...</p></div>
  if (dataError) return <div className="app-error-state"><div className="error-card"><span>Unable to load data</span><h1>Campus data is unavailable</h1><p>{dataError}</p><button className="btn btn-primary" onClick={loadData}>Try again</button></div></div>

  const userInitials = (user?.fullName || 'CampusFlow').split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()
  return <div className={`app-shell ${sidebarCollapsed ? 'sidebar-is-collapsed' : ''}`}>
    <Sidebar active={active} onNavigate={navigate} open={sidebarOpen} onClose={() => setSidebarOpen(false)} user={user} localMode={isSeedMode()} collapsed={sidebarCollapsed} onToggleCollapsed={toggleSidebarCollapsed}/>
    <main className="main-area">
      <header className="topbar">
        <div className="topbar-left"><button className="mobile-menu" title="Open navigation" aria-label="Open navigation" onClick={() => setSidebarOpen(true)}><Menu size={21}/></button><div className="breadcrumb"><span>Workspace</span><b>/</b><strong>{active}</strong></div></div>
        <div className="topbar-right"><span className="date-label">{date}</span><span className="mode-pill"><i/> {isSeedMode() ? 'LOCAL STORAGE' : 'CONNECTED API'}</span><button className="top-icon" title="Help" aria-label="Help"><CircleHelp size={18}/></button><button className="top-icon notification" title="Notifications" aria-label="Notifications"><Bell size={18}/><i/></button><div className="top-profile">{userInitials}</div><span className="profile-name">{user?.fullName || 'Campus user'} <ChevronDown size={13}/></span><button className="btn btn-light btn-sm" onClick={logout}>Sign out</button></div>
      </header>
      <div className="content-wrap">
        {active === 'Dashboard'
          ? <Dashboard data={data} onNavigate={navigate} role={role} availableModules={allowedModules} canManageStudents={canManageModule(role, 'Students')}/>
          : active === 'College'
            ? <CollegeProfilePage profile={collegeProfile} onSaved={profile => { setCollegeProfile(profile); notify('College details saved.'); navigate('Dashboard') }}/>
            : active === 'Access'
              ? <AccessManagementPage students={data.Students || []} currentRole={role} onProfile={() => navigate('College')}/>
              : <ModulePage key={active} name={active} config={visibleConfig} rows={data[active] || []} relatedResults={data.Results || []} canWrite={canManageModule(role, active)} onAdd={add} onUpdate={edit} onDelete={remove}/>}
      </div>
      <footer className="app-footer"><span>© 2026 CampusFlow · Student Management System</span>{isSeedMode() && <button onClick={reset}>Restore local records</button>}<span>{isSeedMode() ? 'Local storage mode' : 'Connected API mode'}</span></footer>
    </main>
    {toast && <div className="toast-message">{toast}</div>}
  </div>
}
