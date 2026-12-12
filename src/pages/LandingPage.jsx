import { useEffect, useState } from 'react'
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, BookOpenCheck, Building2,
  CalendarCheck, Check, ChevronRight, Clapperboard, GraduationCap,
  LayoutDashboard, LibraryBig, Menu, ShieldCheck, UsersRound, X,
} from 'lucide-react'

const capabilities = [
  { icon: GraduationCap, title: 'Student management', description: 'Keep student profiles, enrolments, and essential records easy to find.', tone: 'lime' },
  { icon: UsersRound, title: 'Faculty management', description: 'Bring faculty details and teaching responsibilities into one view.', tone: 'blue' },
  { icon: Building2, title: 'Departments', description: 'Connect departments, people, and the work happening across campus.', tone: 'sand' },
  { icon: BookOpenCheck, title: 'Courses & subjects', description: 'Organise courses, subjects, classrooms, and academic assignments.', tone: 'lime' },
  { icon: CalendarCheck, title: 'Academic records', description: 'Manage attendance, examinations, results, and student progress.', tone: 'blue' },
  { icon: LibraryBig, title: 'Campus services', description: 'Keep fees, library, hostel, and everyday student services together.', tone: 'sand' },
]

const campusScenes = [
  { title: 'Spaces for possibility', label: 'CAMPUS', image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=900&q=82', alt: 'University building framed by campus greenery' },
  { title: 'A community in motion', label: 'CAMPUS LIFE', image: 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=900&q=82', alt: 'Students sharing time on a university campus' },
  { title: 'Room to go deeper', label: 'LEARNING', image: 'https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?auto=format&fit=crop&w=900&q=82', alt: 'University library reading and study space' },
]

function Brand({ footer = false }) {
  return <a className={`cf-brand ${footer ? 'cf-brand-footer' : ''}`} href="#top" aria-label="CampusFlow home">
    <span className="cf-brand-mark"><span/></span>
    <span><b>CampusFlow</b><small>STUDENT MANAGEMENT</small></span>
  </a>
}

function WorkspacePreview() {
  return <div className="cf-product-window" aria-label="CampusFlow dashboard preview">
    <div className="cf-window-top"><div className="cf-window-dots"><i/><i/><i/></div><span>CampusFlow <b>/</b> Sample workspace preview</span><span className="cf-window-avatar">AS</span></div>
    <div className="cf-window-content">
      <aside className="cf-window-sidebar"><span className="cf-window-logo">C</span><i className="active"><LayoutDashboard size={15}/></i><i><UsersRound size={15}/></i><i><BookOpenCheck size={15}/></i><i><CalendarCheck size={15}/></i></aside>
      <div className="cf-window-main"><div className="cf-window-heading"><div><small>SAMPLE CAMPUS RECORDS</small><b>Good morning, Admin</b></div><span>Overview <ChevronRight size={13}/></span></div>
        <div className="cf-window-stats"><article><small>Student records</small><b>3</b><span>Sample records</span></article><article><small>Faculty members</small><b>2</b><span>Sample records</span></article><article><small>Attendance</small><b>100%</b><span>1 recorded entry</span></article></div>
        <div className="cf-window-lower"><article className="cf-window-chart"><div><b>Campus overview</b><small>Student activity</small></div><div className="cf-chart-bars">{[38, 52, 44, 68, 58, 82, 64, 92, 73, 100, 78, 88].map((height, i) => <i key={i} style={{ height: `${height}%` }}/>)}</div><div className="cf-chart-months"><span>Jan</span><span>Mar</span><span>May</span><span>Jul</span><span>Sep</span><span>Dec</span></div></article>
          <article className="cf-window-activity"><b>Campus records</b><span><i/>Student profiles<small>Sample data</small></span><span><i/>Attendance entries<small>Sample data</small></span><span><i/>Course catalogue<small>Sample data</small></span></article></div>
      </div>
    </div>
  </div>
}

export default function LandingPage({ authenticated, onLogin, onDashboard, onLogout, onMovies }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const openWorkspace = authenticated ? onDashboard : onLogin
  useEffect(() => {
    const items = document.querySelectorAll('.cf-reveal')
    if (!('IntersectionObserver' in window)) { items.forEach(item => item.classList.add('is-visible')); return }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target) }
    }), { threshold: .12, rootMargin: '0px 0px -32px 0px' })
    items.forEach(item => observer.observe(item))
    return () => observer.disconnect()
  }, [])

  function closeMenu() { setMenuOpen(false) }

  return <main className="campusflow-page" id="top">
    <header className="cf-nav">
      <div className="cf-nav-inner"><Brand/>
        <button className="cf-menu-toggle" onClick={() => setMenuOpen(value => !value)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen}>{menuOpen ? <X size={21}/> : <Menu size={21}/>}</button>
        <nav className={menuOpen ? 'is-open' : ''} aria-label="Main navigation">
          <a href="#showcase" onClick={closeMenu}>Explore platform</a><a href="#features" onClick={closeMenu}>Features</a><a href="#about" onClick={closeMenu}>About</a>
          {authenticated && <button className="cf-nav-signout" onClick={() => { closeMenu(); onLogout() }}>Sign out</button>}
          {!authenticated && <button className="cf-nav-signin" onClick={() => { closeMenu(); onLogin() }}>Sign in</button>}
          <button className="cf-button cf-button-lime cf-nav-cta" onClick={() => { closeMenu(); openWorkspace() }}>{authenticated ? 'Open workspace' : 'Open workspace'} <ArrowUpRight size={16}/></button>
        </nav>
      </div>
    </header>

    <section className="cf-hero" id="platform">
      <div className="cf-hero-inner">
        <div className="cf-hero-copy"><span className="cf-eyebrow"><i/> A calmer way to run campus</span>
          <h1>Bring your campus into <em>one clear view.</em></h1>
          <p>Student records, academic work, and campus services—together in a workspace that helps your institution stay organised, connected, and in sync.</p>
          <div className="cf-hero-actions"><a className="cf-button cf-button-outline" href="#features">Explore platform <ArrowDownRight size={16}/></a><button className="cf-button cf-button-lime" onClick={openWorkspace}>Open workspace <ArrowUpRight size={16}/></button></div>
          <div className="cf-trust-line"><ShieldCheck size={16}/><span>Organised for teams. Designed around students.</span></div>
        </div>
        <div className="cf-hero-visual">
          <div className="cf-hero-photo"><img src="https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1500&q=88" alt="University building on a leafy campus" onError={event => { event.currentTarget.style.display = 'none' }}/><span className="cf-photo-label"><Building2 size={14}/> A connected campus starts here</span></div>
          <div className="cf-hero-product"><WorkspacePreview/></div>
          <div className="cf-hero-float cf-hero-float-students"><span><UsersRound size={17}/></span><div><b>Student records</b><small>Profiles in one place</small></div></div>
          <div className="cf-hero-float cf-hero-float-term"><span><Check size={15}/></span><div><b>Everything in sync</b><small>One campus workspace</small></div></div>
        </div>
      </div>
      <div className="cf-hero-bottom"><span>ONE CONNECTED WORKSPACE</span><span>BUILT FOR THE PEOPLE BEHIND EVERY RECORD</span><span>01 — 04</span></div>
    </section>

    <section className="cf-campus-strip" aria-label="Campus spaces and learning environments">
      {campusScenes.map(scene => <article className="cf-campus-scene" key={scene.label}>
        <img src={scene.image} alt={scene.alt} loading="lazy" onError={event => { event.currentTarget.style.display = 'none' }}/>
        <div><span>{scene.label}</span><b>{scene.title}</b></div>
      </article>)}
    </section>

    <section className="cf-intro cf-section cf-reveal">
      <div><span className="cf-eyebrow">A BETTER VIEW OF CAMPUS</span><h2>Everything your campus needs.<br/><em>One connected workspace.</em></h2></div>
      <p>From the first student record to the end of term, keep the information your team needs in one clear place.</p>
    </section>

    <section className="cf-features cf-section" id="features">
      <div className="cf-section-heading cf-reveal"><div><span className="cf-eyebrow">THE PLATFORM</span><h2>Less searching.<br/>More forward motion.</h2></div><a href="#showcase">See the workspace <ArrowRight size={16}/></a></div>
      <div className="cf-feature-grid">{capabilities.map(({ icon: Icon, title, description, tone }, index) => <article className={`cf-feature-card cf-feature-${tone} cf-reveal`} key={title} style={{ '--reveal-delay': `${index * 55}ms` }}>
        <span className="cf-feature-index">0{index + 1}</span><span className="cf-feature-icon"><Icon size={21}/></span><h3>{title}</h3><p>{description}</p><span className="cf-feature-arrow"><ArrowUpRight size={17}/></span>
      </article>)}</div>
    </section>

    <section className="cf-showcase cf-section cf-reveal" id="showcase">
      <div className="cf-showcase-copy"><span className="cf-eyebrow">A CLEARER WORKDAY</span><h2>Your campus,<br/><em>in context.</em></h2><p>Move from the daily overview into student, faculty, and academic records without losing the bigger picture.</p>
        <ul><li><Check size={15}/> Student directory and profiles</li><li><Check size={15}/> Courses, subjects, and results</li><li><Check size={15}/> Attendance and campus services</li></ul>
        <button className="cf-text-link" onClick={openWorkspace}>Explore the workspace <ArrowRight size={16}/></button>
      </div>
      <div className="cf-showcase-screen"><WorkspacePreview/><div className="cf-showcase-caption"><span><i/> CAMPUSFLOW DASHBOARD</span><span>Workspace preview</span></div></div>
    </section>

    <section className="cf-about cf-section" id="about">
      <div className="cf-about-heading cf-reveal"><span className="cf-eyebrow">WHY CAMPUSFLOW</span><h2>Less scattered information.<br/><em>More organised campus management.</em></h2><p>Give campus teams a shared place to keep the everyday details moving.</p></div>
      <div className="cf-benefit-list">{[
        ['01', 'Centralised student records', 'Find core student information in a consistent, organised workspace.'],
        ['02', 'Simplified administration', 'Bring repeat campus tasks into a clearer daily rhythm.'],
        ['03', 'Connected academic information', 'Keep courses, attendance, assignments, and results close at hand.'],
        ['04', 'Consistent access to records', 'Role-aware workspaces help teams focus on the information they manage.'],
      ].map(([number, title, description], index) => <article className="cf-benefit cf-reveal" key={number} style={{ '--reveal-delay': `${index * 65}ms` }}><span>{number}</span><div><h3>{title}</h3><p>{description}</p></div><ArrowUpRight size={17}/></article>)}</div>
    </section>

    <section className="cf-final-cta cf-section cf-reveal"><div className="cf-final-orb"/><div><span className="cf-eyebrow">YOUR NEXT BETTER CAMPUS DAY</span><h2>Bring everything together.</h2><p>Make campus administration simpler with CampusFlow.</p></div><button className="cf-button cf-button-lime" onClick={openWorkspace}>Open your workspace <ArrowUpRight size={17}/></button></section>

    <footer className="cf-footer"><div className="cf-footer-main"><div className="cf-footer-brand-block"><Brand footer/><p>A clearer way to organise student, academic, and campus information.</p></div><div className="cf-footer-column"><b>Platform</b><a href="#platform">Explore platform</a><a href="#features">Features</a><a href="#showcase">Workspace preview</a></div><div className="cf-footer-column"><b>CampusFlow</b><a href="#about">About the platform</a><button onClick={onMovies}><Clapperboard size={14}/> Movie discovery</button><button onClick={authenticated ? onDashboard : onLogin}>{authenticated ? 'Open workspace' : 'Sign in'}</button></div><div className="cf-footer-open"><span>READY WHEN YOU ARE</span><button className="cf-button cf-button-outline" onClick={openWorkspace}>Open workspace <ArrowUpRight size={15}/></button></div></div>
      <div className="cf-footer-bottom"><span>© 2026 CampusFlow · Student Management System</span><span>Thoughtful tools for connected campuses</span></div>
    </footer>
  </main>
}
