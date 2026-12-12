import { useEffect, useMemo, useState } from 'react'
import { Bell, ChevronDown, CircleHelp, Menu } from 'lucide-react'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import ModulePage from './pages/ModulePage'
import NotFoundPage from './pages/NotFoundPage'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import MovieDiscovery from './pages/MovieDiscovery'
import { modules } from './data/modules'
import { getRoleModules, canManageModule } from './auth/permissions'
import { createRecord, updateRecord, deleteRecord, resetSeedData } from './services/dataService'
import { loadStore } from './data/localStore'

function getRouteName() {
  const path = window.location.pathname.replace(/^\/+|\/+$/g, '')
  if (!path) return 'Landing'
  if (path.toLowerCase() === 'movies') return 'Movies'
  if (path.toLowerCase() === 'campusflow') return 'Landing'
  if (path.toLowerCase() === 'login') return 'Login'
  if (path.toLowerCase() === 'dashboard') return 'Dashboard'
  const match = Object.keys(modules).find(name => name !== 'Dashboard' && name.toLowerCase() === decodeURIComponent(path).toLowerCase())
  return match || null
}

function isProtectedPage(page) {
  return page === 'Dashboard' || Boolean(page && modules[page] && page !== 'Dashboard')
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
    return user && typeof user.fullName === 'string' ? { ...user, role: 'admin' } : null
  } catch {
    return null
  }
}

function getSavedSidebarState() {
  try { return localStorage.getItem('campusflow_sidebar_collapsed') === 'true' }
  catch { return false }
}

export default function App() {
  const [active, setActive] = useState(getInitialPage)
  const [authenticated, setAuthenticated] = useState(() => Boolean(sessionStorage.getItem('campusflow_auth_token')))
  const [user, setUser] = useState(getSavedUser)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(getSavedSidebarState)
  const [data, setData] = useState({})
  const [loading, setLoading] = useState(() => Boolean(sessionStorage.getItem('campusflow_auth_token')))
  const [toast, setToast] = useState('')
  const role = 'admin'
  const allowedModules = getRoleModules(role)
  const config = active && modules[active] ? modules[active] : null
  const visibleConfig = role === 'teacher' && active === 'Students' && config
    ? { ...config, fields: config.fields.filter(([field]) => ['student_id', 'name', 'dept_id'].includes(field)) }
    : config

  useEffect(() => {
    if (authenticated) {
      setData(loadStore())
      setLoading(false)
    } else {
      setData({})
      setLoading(false)
    }
  }, [authenticated])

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
    document.title = active === 'Movies' ? 'FRAME | Movie Discovery' : `${active === 'Landing' ? 'CampusFlow' : active || 'Page not found'} | Student Management`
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
    if (!authenticated) return navigateTo('Login', '/login')
    if (name === 'Dashboard') return navigateTo('Dashboard', '/dashboard')
    if (!allowedModules.includes(name)) {
      notify('That area is not available in this workspace.')
      return
    }
    navigateTo(name, `/${name.toLowerCase()}`)
  }

  function handleLogin(token, account) {
    const nextUser = { ...(account || {}), fullName: account?.fullName || 'Local Administrator', role: 'admin' }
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
    navigateTo('Landing', '/campusflow')
  }

  function toggleSidebarCollapsed() {
    setSidebarCollapsed(current => {
      const next = !current
      try { localStorage.setItem('campusflow_sidebar_collapsed', String(next)) } catch { /* Optional preference. */ }
      return next
    })
  }

  async function add(record) {
    try {
      const saved = createRecord(active, record)
      setData(previous => ({ ...previous, [active]: [...(previous[active] || []), saved || record] }))
      notify('Record added in this browser.')
    } catch (error) { notify(error.message) }
  }

  async function edit(id, record) {
    try {
      const saved = updateRecord(active, id, record)
      const next = saved || record
      setData(previous => ({ ...previous, [active]: (previous[active] || []).map(row => String(row[config.fields[0][0]]) === String(id) ? next : row) }))
      notify('Record updated in this browser.')
    } catch (error) { notify(error.message) }
  }

  async function remove(id) {
    try {
      deleteRecord(active, id)
      setData(previous => ({ ...previous, [active]: (previous[active] || []).filter(row => String(row[config.fields[0][0]]) !== String(id)) }))
      notify('Record deleted from this browser.')
    } catch (error) { notify(error.message) }
  }

  function reset() {
    if (window.confirm('Restore browser records to their original sample values?')) {
      setData(resetSeedData())
      notify('Sample records restored.')
    }
  }

  const date = useMemo(() => new Intl.DateTimeFormat('en-IN', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
  }).format(new Date()), [])

  if (active === 'Landing') return <LandingPage authenticated={authenticated} onLogin={() => navigateTo('Login', '/login')} onDashboard={() => navigate('Dashboard')} onLogout={logout} onMovies={() => navigateTo('Movies', '/movies')}/>
  if (active === 'Movies') return <MovieDiscovery onCampus={() => navigateTo('Landing', '/campusflow')}/>
  if (active === 'Login') return <LoginPage onLogin={handleLogin} onHome={() => navigateTo('Landing', '/campusflow')}/>
  if (!active) return <NotFoundPage/>
  if (!authenticated) {
    window.history.replaceState({}, '', '/login')
    return <LoginPage onLogin={handleLogin} onHome={() => navigateTo('Landing', '/campusflow')}/>
  }
  if (loading) return <div className="app-loading"><div className="loading-mark">C</div><div className="loading-spinner"/><p>Loading your browser workspace...</p></div>

  const userInitials = (user?.fullName || 'CampusFlow').split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()
  return <div className={`app-shell ${sidebarCollapsed ? 'sidebar-is-collapsed' : ''}`}>
    <Sidebar active={active} onNavigate={navigate} open={sidebarOpen} onClose={() => setSidebarOpen(false)} user={user} collapsed={sidebarCollapsed} onToggleCollapsed={toggleSidebarCollapsed}/>
    <main className="main-area">
      <header className="topbar">
        <div className="topbar-left"><button className="mobile-menu" title="Open navigation" aria-label="Open navigation" onClick={() => setSidebarOpen(true)}><Menu size={21}/></button><div className="breadcrumb"><span>Workspace</span><b>/</b><strong>{active}</strong></div></div>
        <div className="topbar-right"><span className="date-label">{date}</span><span className="mode-pill"><i/> BROWSER STORAGE</span><button className="top-icon" title="Help" aria-label="Help"><CircleHelp size={18}/></button><button className="top-icon notification" title="Notifications" aria-label="Notifications"><Bell size={18}/><i/></button><div className="top-profile">{userInitials}</div><span className="profile-name">{user?.fullName || 'Local user'} <ChevronDown size={13}/></span><button className="btn btn-light btn-sm" onClick={logout}>Sign out</button></div>
      </header>
      <div className="content-wrap">{active === 'Dashboard'
        ? <Dashboard data={data} onNavigate={navigate} role={role} availableModules={allowedModules} canManageStudents/>
        : <ModulePage key={active} name={active} config={visibleConfig} rows={data[active] || []} relatedResults={data.Results || []} canWrite onAdd={add} onUpdate={edit} onDelete={remove}/>}</div>
      <footer className="app-footer"><span>© 2026 CampusFlow · Student Management System</span><button onClick={reset}>Restore sample records</button><span>Stored in this browser</span></footer>
    </main>
    {toast && <div className="toast-message">{toast}</div>}
  </div>
}
