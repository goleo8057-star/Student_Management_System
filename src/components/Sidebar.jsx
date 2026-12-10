import { useEffect, useState } from 'react'
import {
  Building2,
  BookMarked,
  BookOpen,
  CalendarCheck,
  ChevronRight,
  ChartNoAxesColumn,
  ChevronDown,
  ClipboardCheck,
  ClipboardList,
  FilePenLine,
  GraduationCap,
  House,
  IndianRupee,
  LayoutDashboard,
  LibraryBig,
  PanelLeftClose,
  PanelLeftOpen,
  School,
  Settings2,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react'
import { navGroups, modules } from '../data/modules'
import { getRoleModules } from '../auth/permissions'

const icons = {
  LayoutDashboard,
  GraduationCap,
  Building2,
  Users,
  BookOpen,
  LibraryBig,
  School,
  ClipboardList,
  IndianRupee,
  FilePenLine,
  ChartNoAxesColumn,
  BookMarked,
  CalendarCheck,
  ClipboardCheck,
  House,
}

const navPresentation = {
  OVERVIEW: { className: 'overview-nav-group', icon: LayoutDashboard, intro: 'Your campus at a glance' },
  'ACADEMIC MANAGEMENT': { className: 'academic-nav-group', icon: GraduationCap, intro: 'People, programs, and learning spaces' },
  'STUDENT SERVICES': { className: 'service-nav-group', icon: Sparkles, intro: 'Campus essentials, all in one place' },
}

export default function Sidebar({
  active,
  onNavigate,
  open,
  onClose,
  user,
  localMode,
  collapsed,
  onToggleCollapsed,
}) {
  const allowed = new Set(getRoleModules(user?.role))
  const [collapsedGroups, setCollapsedGroups] = useState({})
  const initials = (user?.fullName || 'CampusFlow')
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0])
    .join('')
    .toUpperCase()

  useEffect(() => {
    const activeGroup = navGroups.find(group => group.items.includes(active))
    if (activeGroup) {
      setCollapsedGroups(current => ({ ...current, [activeGroup.title]: false }))
    } else if (active === 'College' || active === 'Access') {
      setCollapsedGroups(current => ({ ...current, 'COLLEGE ACCESS': false }))
    }
  }, [active])

  function goTo(page) {
    onNavigate(page)
    onClose()
  }

  function toggleGroup(title) {
    setCollapsedGroups(current => ({ ...current, [title]: !current[title] }))
  }

  return <>
    <div className={`mobile-scrim ${open ? 'visible' : ''}`} onClick={onClose}/>
    <aside className={`sidebar ${open ? 'sidebar-open' : ''} ${collapsed ? 'sidebar-collapsed' : ''}`}>
      <div className="brand">
        <div className="brand-logo" aria-hidden="true">C</div>
        <div className="brand-copy"><b>CampusFlow</b><small>STUDENT PORTAL</small></div>
        <button className="sidebar-collapse" onClick={onToggleCollapsed} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
          {collapsed ? <PanelLeftOpen size={17}/> : <PanelLeftClose size={17}/>}
        </button>
        <button className="sidebar-close" onClick={onClose} title="Close navigation" aria-label="Close navigation"><PanelLeftClose size={18}/></button>
      </div>

      <div className="nav-scroll">
        {navGroups.map(group => {
          const visibleItems = group.items.filter(item => item === 'Dashboard' || allowed.has(item))
          if (!visibleItems.length) return null
          const presentation = navPresentation[group.title]
          const GroupIcon = presentation?.icon
          const isCollapsed = Boolean(collapsedGroups[group.title])
          return <section className={`nav-group ${isCollapsed ? 'nav-group-collapsed' : ''} ${presentation ? `polished-nav-group ${presentation.className}` : ''}`} key={group.title}>
            <button
              className="nav-caption"
              onClick={() => toggleGroup(group.title)}
              aria-expanded={!isCollapsed}
              title={collapsed ? group.title : undefined}
            >
              {GroupIcon&&<GroupIcon className="section-nav-icon" size={13}/>}<span>{group.title}</span><small>{visibleItems.length}</small><ChevronDown size={13}/>
            </button>
            {!isCollapsed && <>{presentation&&<div className="section-nav-intro"><span>✦</span>{presentation.intro}</div>}<div className="nav-group-items">{visibleItems.map(item => {
              const Icon = icons[modules[item]?.icon] || LayoutDashboard
              return <button
                key={item}
                className={`nav-link ${active === item ? 'active' : ''} ${presentation?'polished-nav-link':''}`}
                onClick={() => goTo(item)}
                title={collapsed ? item : undefined}
                aria-current={active === item ? 'page' : undefined}
              >
                <Icon size={17}/><span>{item}</span>{presentation&&<ChevronRight className="nav-service-arrow" size={14} aria-hidden="true"/>}
              </button>
            })}</div></>}
          </section>
        })}
        {['admin', 'staff'].includes(user?.role) && <section className="nav-group nav-admin-group polished-nav-group access-nav-group">
          <button className="nav-caption" onClick={() => toggleGroup('COLLEGE ACCESS')} aria-expanded={!collapsedGroups['COLLEGE ACCESS']} title={collapsed ? 'College access' : undefined}>
            <ShieldCheck className="section-nav-icon" size={13}/><span>{user?.role === 'admin' ? 'COLLEGE SETUP' : 'TEAM ACCESS'}</span><small>{user?.role === 'admin' ? '2' : '1'}</small><ChevronDown size={13}/>
          </button>
          {!collapsedGroups['COLLEGE ACCESS'] && <><div className="section-nav-intro"><span>✦</span>{user?.role==='admin'?'College profile and team access':'Invite teachers to your team'}</div><div className="nav-group-items">
            {user?.role === 'admin'&&<button className={`nav-link polished-nav-link ${active === 'College' ? 'active' : ''}`} onClick={() => goTo('College')} title={collapsed ? 'College profile' : undefined}><Settings2 size={17}/><span>College profile</span><ChevronRight className="nav-service-arrow" size={14} aria-hidden="true"/></button>}
            <button className={`nav-link polished-nav-link ${active === 'Access' ? 'active' : ''}`} onClick={() => goTo('Access')} title={collapsed ? 'People & access' : undefined}><ShieldCheck size={17}/><span>People & access</span><ChevronRight className="nav-service-arrow" size={14} aria-hidden="true"/></button>
          </div></>}
        </section>}
      </div>

      <div className="sidebar-bottom">
        <div className="sidebar-pulse"><i/><span>Campus pulse</span><b>LIVE</b></div>
        <div className="sidebar-user">
          <div className="user-avatar">{initials}</div>
          <div className="sidebar-user-copy"><b>{user?.fullName || 'Campus user'}</b><small>{user?.role || 'Account'}</small></div>
          <span className="online-indicator" title="Signed in"/>
        </div>
      </div>
    </aside>
  </>
}
