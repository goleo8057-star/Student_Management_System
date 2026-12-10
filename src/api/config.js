const explicitSeedMode = import.meta.env.VITE_ENABLE_SEED_DATA
const legacyMockMode = import.meta.env.VITE_USE_MOCK_API

export const API_CONFIG = {
  seedMode: explicitSeedMode !== undefined
    ? String(explicitSeedMode).toLowerCase() === 'true'
    : String(legacyMockMode ?? import.meta.env.DEV).toLowerCase() !== 'false',
  baseUrl: (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/$/, ''),
  timeoutMs: Number(import.meta.env.VITE_API_TIMEOUT_MS || 15000)
}

export const ENDPOINTS = Object.freeze({
  departments: '/departments',
  students: '/students',
  faculty: '/faculty',
  courses: '/courses',
  subjects: '/subjects',
  classrooms: '/classrooms',
  enrollments: '/enrollments',
  fees: '/fees',
  examinations: '/examinations',
  results: '/results',
  library: '/library',
  attendance: '/attendance',
  assignments: '/assignments',
  hostels: '/hostels'
})
