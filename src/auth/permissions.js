import { moduleNames } from '../data/modules'

const roleModules = {
  admin: moduleNames,
  staff: ['Students', 'Departments', 'Faculty', 'Classrooms', 'Enrollments', 'Fees', 'Library', 'Hostel'],
  teacher: ['Students', 'Courses', 'Subjects', 'Attendance', 'Assignments', 'Examinations', 'Results'],
  student: ['Students', 'Subjects', 'Enrollments', 'Fees', 'Examinations', 'Results', 'Library', 'Attendance', 'Hostel'],
}

const teacherWritable = new Set(['Attendance', 'Assignments', 'Examinations', 'Results'])

export function getRoleModules(role) {
  return roleModules[role] || []
}

export function canManageModule(role, name) {
  return role === 'admin' || role === 'staff' || (role === 'teacher' && teacherWritable.has(name))
}

export function isAdmin(role) {
  return role === 'admin'
}
