import { modules } from '../data/modules'
import { seedData } from '../data/seedData'

const STORAGE_KEY = 'campusflow_sms_mock_v1'
const clone = value => JSON.parse(JSON.stringify(value))

function initialData() {
  return Object.fromEntries(Object.entries(modules)
    .filter(([name]) => name !== 'Dashboard')
    .map(([name]) => [name, clone(seedData[name] || [])]))
}

export function loadStore() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : initialData()
  } catch {
    return initialData()
  }
}

export function saveStore(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function resetStore() {
  const fresh = initialData()
  saveStore(fresh)
  return fresh
}
