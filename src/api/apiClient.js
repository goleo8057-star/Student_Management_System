import { API_CONFIG } from './config'

export class ApiError extends Error {
  constructor(message, status = 0, code = 'NETWORK_ERROR', details = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

function authHeaders() {
  const token = sessionStorage.getItem('campusflow_auth_token')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

export async function apiRequest(path, options = {}) {
  if (!API_CONFIG.baseUrl) throw new ApiError('API base URL is not configured.', 0, 'CONFIG_ERROR')

  const controller = new AbortController()
  const timeoutId = window.setTimeout(() => controller.abort(), API_CONFIG.timeoutMs)
  const isMultipart = options.body instanceof FormData

  try {
    const response = await fetch(`${API_CONFIG.baseUrl}${path}`, {
      ...options,
      headers: {
        ...(!isMultipart ? { 'Content-Type': 'application/json' } : {}),
        ...authHeaders(),
        ...(options.headers || {})
      },
      signal: controller.signal
    })

    const text = await response.text()
    let payload = null
    if (text) {
      try { payload = JSON.parse(text) } catch { payload = text }
    }

    if (response.status === 401) throw new ApiError('Your session has expired. Please sign in again.', 401, 'UNAUTHORIZED', payload)
    if (response.status === 403) throw new ApiError('You do not have permission to perform this action.', 403, 'FORBIDDEN', payload)
    if (!response.ok) {
      const message = payload?.message || payload?.error || `The request failed (${response.status}).`
      throw new ApiError(message, response.status, 'HTTP_ERROR', payload)
    }

    if (payload && typeof payload === 'object' && 'data' in payload) return payload.data
    if (payload && typeof payload === 'object' && 'records' in payload) return payload.records
    return payload
  } catch (error) {
    if (error instanceof ApiError) throw error
    if (error.name === 'AbortError') throw new ApiError('The server took too long to respond. Please try again.', 408, 'TIMEOUT')
    throw new ApiError('Unable to reach the backend. Check your connection and API configuration.', 0, 'NETWORK_ERROR')
  } finally {
    window.clearTimeout(timeoutId)
  }
}
