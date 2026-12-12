const API_KEY = import.meta.env.VITE_TMDB_API_KEY
const API_BASE = (import.meta.env.VITE_TMDB_API_BASE_URL || (API_KEY ? 'https://api.themoviedb.org/3' : '/api/tmdb')).replace(/\/$/, '')

export const TMDB_IMAGE = 'https://image.tmdb.org/t/p'
export async function tmdb(path, params = {}, signal) {
  const url = new URL(`${API_BASE}${path}`, window.location.origin)
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, value)
  })
  if (API_KEY) url.searchParams.set('api_key', API_KEY)
  const response = await fetch(url, { signal, headers: API_KEY ? {} : { Accept: 'application/json' } })
  if (!response.ok) {
    if (response.status === 401) throw new Error('TMDB could not authenticate this request. Check the API configuration.')
    if (response.status === 404 && API_BASE.startsWith('/api/')) throw new Error('Movie data is not connected yet. Configure the TMDB API proxy or a public browser API key.')
    throw new Error(`Movie data could not be loaded (${response.status}). Please try again.`)
  }
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('TMDB is not connected yet. Configure the movie API proxy or a public browser API key.')
  }
  return response.json()
}

export function posterUrl(path, size = 'w500') {
  return path ? `${TMDB_IMAGE}/${size}${path}` : ''
}

export function backdropUrl(path, size = 'w1280') {
  return path ? `${TMDB_IMAGE}/${size}${path}` : ''
}

export function yearOf(date) { return date?.slice(0, 4) || '—' }
