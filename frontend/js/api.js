import { API_BASE_URL } from './config.js'

export async function apiRequest(path, options = {}) {
  const token = sessionStorage.getItem('portfolio-access-token')
  const headers = new Headers(options.headers ?? {})
  const isFormData = options.body instanceof FormData

  if (!isFormData && options.body !== undefined) headers.set('Content-Type', 'application/json')
  if (token) headers.set('Authorization', `Bearer ${token}`)

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  })

  if (response.status === 204) return null
  const data = await response.json().catch(() => null)
  if (!response.ok) throw new Error(data?.detail ?? `Request failed (${response.status})`)
  return data
}

export function getJson(path) {
  return apiRequest(path)
}

export function sendJson(path, method, value) {
  return apiRequest(path, { method, body: JSON.stringify(value) })
}