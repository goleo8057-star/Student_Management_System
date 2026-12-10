import {
  ArrowRight,
  BookOpenCheck,
  Building2,
  CalendarCheck,
  GraduationCap,
  LogOut,
  ShieldCheck,
  Sparkles,
  UsersRound,
} from 'lucide-react'

const features = [
  {
    icon: GraduationCap,
    title: 'Student records',
    description: 'Find the details your team needs without digging through scattered files.',
    accent: 'mint',
  },
  {
    icon: BookOpenCheck,
    title: 'Academic planning',
    description: 'Keep courses, subjects, assignments, and results in one clear view.',
    accent: 'lime',
  },
  {
    icon: CalendarCheck,
    title: 'Everyday operations',
    description: 'Make attendance and routine campus tasks easier to stay on top of.',
    accent: 'peach',
  },
  {
    icon: Building2,
    title: 'Campus services',
    description: 'Bring fees, library, hostel, and student services into the same flow.',
    accent: 'sky',
  },
]

export default function LandingPage({ authenticated, onLogin, onDashboard, onLogout }) {
  const continueAction = authenticated ? onDashboard : onLogin

  return <main className="public-page">
    <header className="public-nav">
      <a className="public-brand" href="/" onClick={event => event.preventDefault()} aria-label="CampusFlow home">
        <span className="public-brand-mark">C</span>
        <span><b>CampusFlow</b><small>STUDENT MANAGEMENT</small></span>
      </a>
      <nav className="public-nav-actions" aria-label="Main navigation">
        <a className="public-nav-anchor" href="#features">Explore platform</a>
        <a className="public-nav-anchor" href="#access-model">Access model</a>
        {authenticated ? <>
          <button className="btn btn-light public-nav-link" onClick={onLogout}>
            <LogOut size={16}/> Sign out
          </button>
          <button className="btn btn-primary public-nav-primary" onClick={onDashboard}>
            Open workspace <ArrowRight size={16}/>
          </button>
        </> : <button className="btn btn-primary public-nav-primary" onClick={onLogin}>
          Sign in <ArrowRight size={16}/>
        </button>}
      </nav>
    </header>

    <section className="landing-hero">
      <div className="landing-copy">
        <span className="landing-eyebrow"><Sparkles size={16}/> A calmer way to run campus</span>
        <h1>Bring your campus into <em>one clear view.</em></h1>
        <p>Student records, academic work, and campus services—together in a workspace that helps your team spend less time searching and more time supporting students.</p>
        <div className="landing-actions">
          <button className="btn btn-primary landing-cta" onClick={continueAction}>
            {authenticated ? 'Open your workspace' : 'Get started'} <ArrowRight size={17}/>
          </button>
          <a className="landing-secondary-link" href="#features">See what you can manage</a>
        </div>
        <div className="landing-trust"><ShieldCheck size={18}/> Organized for teams. Designed around students.</div>
      </div>

      <div className="landing-visual" aria-label="Illustration of the CampusFlow workspace">
        <div className="landing-orbit landing-orbit-a"/>
        <div className="landing-orbit landing-orbit-b"/>
        <div className="landing-campus-card">
          <div className="landing-card-top">
            <span className="landing-card-icon"><GraduationCap size={21}/></span>
            <span className="landing-card-status"><i/> CAMPUS AT A GLANCE</span>
          </div>
          <div className="landing-card-heading">
            <div><small>YOUR CAMPUS, CONNECTED</small><b className="landing-card-title">A little more in sync.</b></div>
            <span className="landing-card-menu" aria-hidden="true">···</span>
          </div>
          <div className="landing-preview-grid">
            <div className="landing-preview-tile landing-preview-students">
              <span><UsersRound size={17}/></span><b>Students</b><small>Records in one place</small>
            </div>
            <div className="landing-preview-tile landing-preview-academics">
              <span><BookOpenCheck size={17}/></span><b>Academics</b><small>Courses to results</small>
            </div>
            <div className="landing-preview-tile landing-preview-services">
              <span><Building2 size={17}/></span><b>Campus services</b><small>Everyday essentials</small>
            </div>
          </div>
          <div className="landing-card-footer"><span><i/> One workspace</span><span>Made for campus teams</span></div>
        </div>
        <div className="landing-float landing-float-top"><span><BookOpenCheck size={18}/></span><b>Academics, all together</b></div>
        <div className="landing-float landing-float-bottom"><span><ShieldCheck size={18}/></span><b>Clear by design</b><i/></div>
      </div>
    </section>

    <section className="landing-access-flow" id="access-model">
      <div className="landing-access-heading"><span className="landing-eyebrow"><ShieldCheck size={15}/> ACCESS THAT FOLLOWS YOUR CAMPUS</span><h2>One college. A clear path to every team.</h2><p>Access starts with the college administrator and is delegated to the people who lead each part of campus life.</p></div>
      <div className="landing-access-steps">
        <article className="access-step-card access-step-admin"><span className="access-step-number">01</span><span className="access-step-icon"><Building2 size={22}/></span><small>COLLEGE ADMINISTRATOR</small><h3>Set up the college</h3><p>The college administrator signs in, completes the college profile, and invites staff and students.</p><span className="access-step-output">Invites staff + students <ArrowRight size={14}/></span></article>
        <div className="access-step-connector"><ArrowRight size={19}/></div>
        <article className="access-step-card access-step-staff"><span className="access-step-number">02</span><span className="access-step-icon"><UsersRound size={22}/></span><small>CAMPUS STAFF</small><h3>Build the teaching team</h3><p>Staff sign in to People & access and send private invitations to teachers.</p><span className="access-step-output">Invites teachers <ArrowRight size={14}/></span></article>
        <div className="access-step-connector"><ArrowRight size={19}/></div>
        <article className="access-step-card access-step-teacher"><span className="access-step-number">03</span><span className="access-step-icon"><GraduationCap size={22}/></span><small>TEACHERS</small><h3>Join their workspace</h3><p>Teachers accept their invitation and open the academic tools assigned to their role.</p><span className="access-step-output">Role-based workspace <ShieldCheck size={14}/></span></article>
      </div>
      <div className="landing-access-note"><ShieldCheck size={17}/><span>Each invitation is private, expires after 72 hours, and can be used once. Access is checked by the server.</span><button onClick={continueAction}>{authenticated?'Open workspace':'Sign in to begin'} <ArrowRight size={15}/></button></div>
    </section>

    <section className="landing-features" id="features">
      <div className="landing-section-heading">
        <span className="landing-eyebrow">LESS ADMIN. MORE MOMENTUM.</span>
        <h2>One platform for the work that keeps campus moving.</h2>
        <p>Go from scattered tasks to a connected day—without losing sight of the people behind every record.</p>
      </div>
      <div className="landing-feature-grid">
        {features.map(({ icon: Icon, title, description, accent }, index) => <article className="landing-feature-card" key={title}>
          <span className={`landing-feature-icon ${accent}`}><Icon size={21}/></span>
          <span className="landing-feature-number">0{index + 1}</span>
          <h3>{title}</h3>
          <p>{description}</p>
          <span className="landing-feature-arrow" aria-hidden="true"><ArrowRight size={17}/></span>
        </article>)}
      </div>
    </section>

    <section className="landing-outro">
      <div className="landing-outro-mark"><Sparkles size={22}/></div>
      <div>
        <span>YOUR NEXT BETTER CAMPUS DAY</span>
        <h2>Make room for the work that matters.</h2>
        <p>Start with one shared workspace for your campus team.</p>
      </div>
      <button className="btn landing-outro-button" onClick={continueAction}>
        {authenticated ? 'Go to workspace' : 'Sign in to continue'} <ArrowRight size={17}/>
      </button>
    </section>

    <footer className="public-footer">
      <a className="public-footer-brand" href="/" onClick={event => event.preventDefault()}>CampusFlow</a>
      <span>© 2026 CampusFlow · Student Management System</span>
      <span>Thoughtful tools for connected campuses</span>
    </footer>
  </main>
}
