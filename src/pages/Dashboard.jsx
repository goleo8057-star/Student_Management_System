import { useEffect, useState } from 'react'
import {
  Activity,
  ArrowUpRight,
  BookMarked,
  BookOpen,
  Building2,
  CalendarCheck,
  ChevronRight,
  CircleCheck,
  Clock3,
  FilePenLine,
  GraduationCap,
  Maximize2,
  Minimize2,
  Plus,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react'
import { moduleNames } from '../data/modules'
import { isSeedMode } from '../services/dataService'

const iconMap = {
  Students: GraduationCap,
  Departments: Building2,
  Faculty: Users,
  Courses: BookOpen,
  Attendance: CalendarCheck,
  Assignments: FilePenLine,
  Library: BookMarked,
}

const monthLabel = value => new Intl.DateTimeFormat('en', { month: 'short' }).format(value)
const validDate = value => {
  const date = value ? new Date(value) : null
  return date && !Number.isNaN(date.getTime()) ? date : null
}

function AnalyticsSection({ data }) {
  const students = data.Students || []
  const departments = data.Departments || []
  const attendance = data.Attendance || []
  const fees = data.Fees || []
  const departmentCounts = departments.map(department => ({
    label: department.dept_name || department.department_name || `Department ${department.dept_id}`,
    count: students.filter(student => String(student.dept_id) === String(department.dept_id)).length,
  })).filter(item => item.count > 0)
  const unassigned = students.filter(student => !departments.some(department => String(department.dept_id) === String(student.dept_id))).length
  if (unassigned) departmentCounts.push({ label: 'Other / unassigned', count: unassigned })
  const maxDepartment = Math.max(1, ...departmentCounts.map(item => item.count))

  const monthKeys = [...new Set(fees.map(record => validDate(record.payment_date)).filter(Boolean)
    .map(date => `${date.getFullYear()}-${date.getMonth()}`))].sort((a, b) => {
      const [ay, am] = a.split('-').map(Number); const [by, bm] = b.split('-').map(Number)
      return ay - by || am - bm
    }).slice(-6)
  const monthlyFees = monthKeys.map(key => {
    const [year, month] = key.split('-').map(Number)
    const total = fees.filter(record => {
      const date = validDate(record.payment_date)
      return date && date.getFullYear() === year && date.getMonth() === month && String(record.fees_paid).toLowerCase() === 'yes'
    }).reduce((sum, record) => sum + Number(record.amount || 0), 0)
    return { label: monthLabel(new Date(year, month, 1)), total }
  })
  const maxFees = Math.max(1, ...monthlyFees.map(item => item.total))
  const attendanceGroups = attendance.reduce((groups, record) => {
    const label = String(record.status || 'Unknown').trim()
    const key = label.toLowerCase()
    const existing = groups.find(item => item.key === key)
    if (existing) existing.count += 1
    else groups.push({ key, label, count: 1 })
    return groups
  }, [])
  const present = attendanceGroups.find(item => ['present', 'p', 'late'].includes(item.key))?.count || 0
  const attendanceRate = attendance.length ? Math.round(present / attendance.length * 100) : 0
  const donut = attendanceGroups.reduce((result, item) => {
    const start = result.offset
    const end = start + item.count / Math.max(1, attendance.length) * 100
    result.stops.push(`var(--attendance-${item.key === 'present' || item.key === 'p' || item.key === 'late' ? 'present' : item.key === 'absent' || item.key === 'a' ? 'absent' : 'other'}) ${start}% ${end}%`)
    result.offset = end
    return result
  }, { stops: [], offset: 0 }).stops.join(', ')

  return <section className="analytics-section" aria-labelledby="analytics-title">
    <div className="section-intro analytics-intro"><div><span className="section-kicker">CAMPUS INSIGHTS</span><h2 id="analytics-title">Analytics at a glance</h2></div><span className="analytics-caption"><Activity size={14}/> Based on available records</span></div>
    <div className="analytics-grid">
      <article className="analytics-card"><div className="analytics-card-heading"><div><span className="analytics-icon enrollment-icon"><GraduationCap size={17}/></span><div><h3>Students by department</h3><p>Current enrollment distribution</p></div></div><strong>{students.length}<small> total</small></strong></div>
        {departmentCounts.length ? <div className="department-chart">{departmentCounts.map((item, index) => <div className="department-row" key={item.label}><div className="department-label"><span>{item.label}</span><b>{item.count}</b></div><div className="bar-track"><i className={`department-bar bar-tone-${index % 4}`} style={{width:`${Math.max(5, item.count / maxDepartment * 100)}%`}}/></div></div>)}</div> : <div className="chart-empty">Add student and department records to see enrollment distribution.</div>}
      </article>
      <article className="analytics-card"><div className="analytics-card-heading"><div><span className="analytics-icon attendance-icon"><CalendarCheck size={17}/></span><div><h3>Attendance snapshot</h3><p>Recorded attendance status</p></div></div><strong>{attendance.length}<small> entries</small></strong></div>
        {attendance.length ? <div className="attendance-chart"><div className="attendance-donut" style={{background:`conic-gradient(${donut})`}}><div><strong>{attendanceRate}%</strong><small>present</small></div></div><div className="attendance-legend">{attendanceGroups.map(item => <div key={item.key}><i className={['present','p','late'].includes(item.key)?'legend-present':['absent','a'].includes(item.key)?'legend-absent':'legend-other'}/><span>{item.label}</span><b>{item.count}</b></div>)}</div></div> : <div className="chart-empty">Attendance insights will appear when attendance records are added.</div>}
      </article>
      <article className="analytics-card fee-analytics-card"><div className="analytics-card-heading"><div><span className="analytics-icon fees-icon"><Wallet size={17}/></span><div><h3>Fee collection</h3><p>Paid amounts by recorded month</p></div></div><strong>₹{fees.filter(item => String(item.fees_paid).toLowerCase() === 'yes').reduce((sum, item) => sum + Number(item.amount || 0), 0).toLocaleString('en-IN')}</strong></div>
        {monthlyFees.length ? <div className="fee-chart" role="img" aria-label={`Fee collections by month: ${monthlyFees.map(item => `${item.label} ₹${item.total}`).join(', ')}`}>{monthlyFees.map(item => <div className="fee-month" key={item.label}><div className="fee-bar-wrap"><i style={{height:`${Math.max(5, item.total / maxFees * 100)}%`}} title={`₹${item.total.toLocaleString('en-IN')}`}/></div><span>{item.label}</span></div>)}</div> : <div className="chart-empty">Add dated fee payments to see monthly collection trends.</div>}
      </article>
    </div>
  </section>
}

function StudentInsights({ data }) {
  const attendance = data.Attendance || []
  const results = [...(data.Results || [])].slice(-5).reverse()
  const fees = data.Fees || []
  const books = data.Library || []
  const presentCount = attendance.filter(record => ['present', 'p', 'late'].includes(String(record.status || '').toLowerCase())).length
  const attendanceRate = attendance.length ? Math.round(presentCount / attendance.length * 100) : null
  const paidFees = fees.filter(record => String(record.fees_paid).toLowerCase() === 'yes').length
  const outstandingFees = fees.filter(record => String(record.fees_paid).toLowerCase() !== 'yes').reduce((sum, record) => sum + Number(record.amount || 0), 0)
  const activeBooks = books.filter(book => !['returned', 'yes'].includes(String(book.return_status || '').toLowerCase()))
  const overdueBooks = activeBooks.filter(book => {
    const due = validDate(book.due_date)
    return due && due < new Date()
  })
  return <section className="student-insights" aria-label="Your academic insights">
    <div className="section-intro analytics-intro"><div><span className="section-kicker">YOUR PROGRESS</span><h2>Academic snapshot</h2></div><span className="analytics-caption"><Activity size={14}/> Personal records</span></div>
    <div className="student-insights-grid">
      <article className="student-insight-card student-performance"><div className="student-insight-heading"><span className="analytics-icon enrollment-icon"><GraduationCap size={18}/></span><div><h3>Your results</h3><p>Recorded subject marks</p></div></div>
        {results.length ? <div className="student-results-list">{results.map((result, index) => {
          const score = Number(result.marks_obtained)
          const maximum = Number(result.max_marks)
          const percent = Number.isFinite(score) && maximum > 0 ? Math.max(0, Math.min(100, score / maximum * 100)) : 0
          return <div className="student-result-row" key={result.result_id || index}><div className="student-result-label"><span>{result.Subject_name || `Assessment ${index + 1}`}</span><b>{Number.isFinite(score) && maximum ? `${score}/${maximum}` : (result.Grade || 'Recorded')}</b></div><div className="bar-track"><i className="student-result-bar" style={{width:`${percent}%`}}/></div><small>{result.Grade ? `Grade ${result.Grade}` : `${Math.round(percent)}%`}</small></div>
        })}</div> : <div className="chart-empty">Your subject results will appear here when they are recorded.</div>}
      </article>
      <article className="student-insight-card student-attendance"><div className="student-insight-heading"><span className="analytics-icon attendance-icon"><CalendarCheck size={18}/></span><div><h3>Attendance</h3><p>Your recorded class participation</p></div></div>
        {attendanceRate === null ? <div className="chart-empty">Attendance progress will appear after your first record.</div> : <div className="student-attendance-content"><div className="attendance-donut" style={{background:`conic-gradient(var(--attendance-present) ${attendanceRate}%, #e9edf4 ${attendanceRate}% 100%)`}}><div><strong>{attendanceRate}%</strong><small>present</small></div></div><div className="student-attendance-copy"><b>{presentCount} of {attendance.length} classes</b><span>{attendanceRate >= 75 ? 'You are keeping a steady rhythm.' : 'Check in with your instructor about your attendance.'}</span></div></div>}
      </article>
      <article className="student-insight-card student-services"><div className="student-insight-heading"><span className="analytics-icon fees-icon"><BookMarked size={18}/></span><div><h3>Campus checklist</h3><p>Fees and library items linked to your account</p></div></div>
        <div className="student-checklist">
          <div className="student-check-row"><span className="check-row-icon fee-check"><Wallet size={16}/></span><span><b>Fee payments</b><small>{fees.length ? `${paidFees} of ${fees.length} records paid` : 'No fee records yet'}</small></span><strong className={outstandingFees ? 'check-attention' : 'check-good'}>{outstandingFees ? `₹${outstandingFees.toLocaleString('en-IN')} due` : fees.length ? 'Up to date' : '—'}</strong></div>
          <div className="student-check-row"><span className="check-row-icon library-check"><BookMarked size={16}/></span><span><b>Library books</b><small>{activeBooks.length ? `${activeBooks.length} item${activeBooks.length === 1 ? '' : 's'} still on loan` : 'No books on loan'}</small></span><strong className={overdueBooks.length ? 'check-attention' : 'check-good'}>{overdueBooks.length ? `${overdueBooks.length} overdue` : activeBooks.length ? 'In progress' : 'Clear'}</strong></div>
        </div>
      </article>
    </div>
  </section>
}

function getSavedWidth() {
  try {
    return localStorage.getItem('campusflow_dashboard_width') === 'wide'
  } catch {
    return false
  }
}

export default function Dashboard({
  data,
  onNavigate,
  role = 'admin',
  availableModules = moduleNames,
  canManageStudents = true,
}) {
  const [wide, setWide] = useState(getSavedWidth)
  const students = data.Students?.length || 0
  const recent = (data.Students || []).slice(-5).reverse()
  const subjects = data.Subjects?.length || 0
  const attendance = data.Attendance?.length || 0
  const assignments = data.Assignments?.length || 0
  const fees = (data.Fees || []).filter(record => String(record.fees_paid).toLowerCase() === 'yes')
    .reduce((total, record) => total + Number(record.amount || 0), 0)
  const quickModules = availableModules.filter(name => name !== 'Dashboard').slice(0, 8)
  const firstModule = role === 'student' ? 'Results' : role === 'teacher' ? 'Attendance' : 'Students'

  useEffect(() => {
    try {
      localStorage.setItem('campusflow_dashboard_width', wide ? 'wide' : 'focused')
    } catch {
      // The layout preference is optional when browser storage is unavailable.
    }
  }, [wide])

  const statsByRole = {
    admin: [
      { label: 'Enrolled students', value: students, note: 'Across campus', icon: GraduationCap, cls: 'mint' },
      { label: 'Teaching faculty', value: data.Faculty?.length || 0, note: 'Faculty records', icon: Users, cls: 'lavender' },
      { label: 'Courses running', value: data.Courses?.length || 0, note: 'Available courses', icon: BookOpen, cls: 'peach' },
      { label: 'Fees collected', value: `₹${fees.toLocaleString('en-IN')}`, note: 'Payments marked paid', icon: Wallet, cls: 'sky' },
    ],
    staff: [
      { label: 'Student records', value: students, note: 'Available to your team', icon: GraduationCap, cls: 'mint' },
      { label: 'Enrollments', value: data.Enrollments?.length || 0, note: 'Enrollment records', icon: BookOpen, cls: 'lavender' },
      { label: 'Fee records', value: data.Fees?.length || 0, note: 'Payment entries', icon: Wallet, cls: 'peach' },
      { label: 'Library issues', value: data.Library?.length || 0, note: 'Library service records', icon: BookMarked, cls: 'sky' },
    ],
    teacher: [
      { label: 'Students in view', value: students, note: 'Names and IDs only', icon: GraduationCap, cls: 'mint' },
      { label: 'Subjects', value: subjects, note: 'Teaching subjects', icon: BookOpen, cls: 'lavender' },
      { label: 'Attendance entries', value: attendance, note: 'Academic records', icon: CalendarCheck, cls: 'peach' },
      { label: 'Assignments', value: assignments, note: 'Teaching activities', icon: FilePenLine, cls: 'sky' },
    ],
    student: [
      { label: 'Subjects', value: subjects, note: 'Your subject records', icon: BookOpen, cls: 'mint' },
      { label: 'Results posted', value: data.Results?.length || 0, note: 'Recorded assessments', icon: FilePenLine, cls: 'lavender' },
      { label: 'Attendance rate', value: attendance ? `${Math.round((data.Attendance || []).filter(record => ['present', 'p', 'late'].includes(String(record.status || '').toLowerCase())).length / attendance * 100)}%` : '—', note: attendance ? `${attendance} class records` : 'No records yet', icon: CalendarCheck, cls: 'peach' },
      { label: 'Library loans', value: data.Library?.length || 0, note: 'Your library records', icon: BookMarked, cls: 'sky' },
    ],
  }
  const stats = statsByRole[role] || statsByRole.student

  return <div className={`dashboard-page ${wide ? 'dashboard-wide' : ''} ${role === 'student' ? 'dashboard-student' : ''}`}>
    <section className="hero-welcome">
      <div className="hero-grid" aria-hidden="true"/>
      <div className="hero-copy">
        <div className="eyebrow"><span className="eyebrow-spark"><Sparkles size={15}/></span><span>{role === 'student' ? 'YOUR PERSONAL CAMPUS VIEW' : 'CAMPUSFLOW · LIVE OVERVIEW'}</span><span className="hero-live-badge"><i/> LIVE</span></div>
        <h1>{role === 'student' ? <>Your semester,<br/><em>in full view.</em></> : <>Campus, connected.<br/><em>Progress in motion.</em></>}</h1>
        <p>{role === 'student'
          ? 'Your academic progress and campus services, together in one secure place.'
          : 'A live view of the people, learning, and everyday work moving your college forward.'}</p>
        <button className="hero-cta" onClick={() => onNavigate(firstModule)}>
          {canManageStudents ? <><Plus size={17}/> Add a student</> : <>Open {firstModule}</>}
          <ArrowUpRight size={16}/>
        </button>
      </div>
      <div className="hero-art" aria-hidden="true">
        <div className="orbit orbit-one"/>
        <div className="orbit orbit-two"/>
        <div className="art-number"><strong>{String(students).padStart(2, '0')}</strong><span>STUDENTS<br/>IN YOUR VIEW</span></div>
        <div className="art-card card-top"><span className="art-icon"><Activity size={20}/></span><div><b>Campus pulse</b><small>Workspace is in motion</small></div><span className="art-dot"/></div>
        <div className="art-card card-bottom"><span className="mini-bars"><i/><i/><i/><i/><i/></span><div><b>Academic rhythm</b><small>Everything in sync</small></div></div>
        <span className="hero-node hero-node-one"/>
        <span className="hero-node hero-node-two"/>
      </div>
    </section>

    <div className="section-intro dashboard-section-intro">
      <div><span className="section-kicker">AT A GLANCE</span><h2>{role === 'student' ? 'Your campus snapshot' : 'Campus overview'}</h2></div>
      <div className="dashboard-tools">
        <span className="live-label"><i/> Live workspace snapshot</span>
        <button
          className="canvas-toggle"
          type="button"
          aria-pressed={wide}
          aria-label={wide ? 'Switch to focused dashboard width' : 'Switch to wide dashboard'}
          title={wide ? 'Return to focused width' : 'Expand dashboard to wide view'}
          onClick={() => setWide(value => !value)}
        >
          {wide ? <Minimize2 size={15}/> : <Maximize2 size={15}/>}
          <span>{wide ? 'Focused view' : 'Wide view'}</span>
        </button>
      </div>
    </div>

    <div className="stats-grid">{stats.map(stat => <article className="stat-card" key={stat.label}>
      <div className="stat-card-head"><span>{stat.label}</span><span className={`stat-icon ${stat.cls}`}><stat.icon size={19}/></span></div>
      <div className="stat-value">{stat.value}</div>
      <div className="stat-foot"><span>{stat.note}</span><b><Activity size={12}/> Live</b></div>
    </article>)}</div>

    {role === 'student' ? <StudentInsights data={data}/> : <AnalyticsSection data={data}/>}

    <div className="dashboard-lower">
      <section className="panel activity-panel">
        <div className="panel-heading"><div><span className="section-kicker">LATEST UPDATES</span><h2>{role === 'student' ? 'Your student record' : 'Student records'}</h2><p>{role === 'student' ? 'Your own student profile.' : 'Student information available to your role.'}</p></div><button className="text-action" onClick={() => onNavigate('Students')}>View records <ArrowUpRight size={15}/></button></div>
        {recent.length ? <div className="recent-list">{recent.map((student, index) => <div className="recent-row" key={student.student_id || index}>
          <div className="person-avatar">{String(student.name || 'ST').split(' ').map(part => part[0]).slice(0, 2).join('')}</div>
          <div className="person-info"><b>{student.name}</b>{role !== 'teacher' && <small>{student.email}</small>}</div>
          <span className="dept-chip">Dept. {student.dept_id}</span><span className="record-status"><CircleCheck size={13}/> In workspace</span>
        </div>)}</div> : <div className="empty-dashboard">No student records are available for this account.</div>}
      </section>
      <section className="panel quick-panel">
        <div className="panel-heading"><div><span className="section-kicker">WORKSPACE</span><h2>Jump right in</h2><p>Open an area available to your role.</p></div></div>
        <div className="quick-grid">{quickModules.map(name => {
          const Icon = iconMap[name] || BookOpen
          return <button key={name} onClick={() => onNavigate(name)}><span className="quick-icon"><Icon size={18}/></span><span><b>{name}</b><small>{(data[name] || []).length} records</small></span><ChevronRight size={16}/></button>
        })}</div>
      </section>
    </div>

    <div className="bottom-note"><div className="note-symbol"><Clock3 size={17}/></div><div><b>Your workspace is ready</b><span>{isSeedMode() ? 'Changes made here are saved in this browser.' : 'Changes are saved to the connected database.'}</span></div><span className="local-data-tag">{isSeedMode() ? 'LOCAL STORAGE' : 'DATABASE'}</span></div>
  </div>
}
