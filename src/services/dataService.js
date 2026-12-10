import { loadStore, saveStore, resetStore } from '../data/localStore'

export function listRecords(moduleName) {
  return loadStore()[moduleName] || []
}

export function createRecord(moduleName, record) {
  const data = loadStore()
  const saved = { ...record }
  data[moduleName] = [...(data[moduleName] || []), saved]
  saveStore(data)
  return saved
}

export function updateRecord(moduleName, id, record) {
  const data = loadStore()
  const idKey = Object.keys(record)[0]
  data[moduleName] = (data[moduleName] || []).map(row =>
    String(row[idKey] ?? row.id) === String(id) ? { ...record } : row)
  saveStore(data)
  return record
}

export function deleteRecord(moduleName, id) {
  const data = loadStore()
  const idKey = Object.keys(data[moduleName]?.[0] || {}).find(key => key.endsWith('_id')) || 'id'
  data[moduleName] = (data[moduleName] || []).filter(row => String(row[idKey] ?? row.id) !== String(id))
  saveStore(data)
  return true
}

export function resetSeedData() {
  return resetStore()
}
