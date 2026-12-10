import { API_CONFIG, ENDPOINTS } from '../api/config'
import { apiRequest } from '../api/apiClient'
import { loadStore, saveStore, resetStore } from '../api/mockStore'

export function isSeedMode() {
  return API_CONFIG.seedMode
}

export function normalizeDataPayload(payload) {
  return Array.isArray(payload) ? payload : []
}

export async function listRecords(moduleName, endpoint) {
  if (isSeedMode()) return loadStore()[moduleName] || []
  return normalizeDataPayload(await apiRequest(endpoint || ENDPOINTS[moduleName.toLowerCase()] || `/${moduleName.toLowerCase()}`))
}

export async function createRecord(moduleName, record, endpoint) {
  if (isSeedMode()) {
    const data = loadStore()
    data[moduleName] = [...(data[moduleName] || []), record]
    saveStore(data)
    return record
  }
  return apiRequest(endpoint, { method: 'POST', body: JSON.stringify(record) })
}

export async function updateRecord(moduleName, id, record, endpoint) {
  if (isSeedMode()) {
    const data = loadStore()
    const idKey = Object.keys(record)[0]
    data[moduleName] = (data[moduleName] || []).map(row =>
      String(row[idKey] ?? row.id) === String(id) ? record : row
    )
    saveStore(data)
    return record
  }
  return apiRequest(`${endpoint}/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(record) })
}

export async function deleteRecord(moduleName, id, endpoint) {
  if (isSeedMode()) {
    const data = loadStore()
    const idKey = Object.keys(data[moduleName]?.[0] || {}).find(key => key.endsWith('_id')) || 'id'
    data[moduleName] = (data[moduleName] || []).filter(row => String(row[idKey] ?? row.id) !== String(id))
    saveStore(data)
    return true
  }
  return apiRequest(`${endpoint}/${encodeURIComponent(id)}`, { method: 'DELETE' })
}

export function resetSeedData() {
  if (!isSeedMode()) return null
  return resetStore()
}
