import { apiRequest } from './api.js'

const tokenKey = 'portfolio-access-token'
const expiryKey = 'portfolio-access-expiry'

export async function signIn(email, password) {
  const session = await apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  sessionStorage.setItem(tokenKey, session.access_token)
  sessionStorage.setItem(expiryKey, String(Date.now() + session.expires_in * 1000))
  return session
}

export function isAuthenticated() {
  const expiresAt = Number(sessionStorage.getItem(expiryKey))
  return Boolean(sessionStorage.getItem(tokenKey) && expiresAt > Date.now())
}

export function signOut() {
  sessionStorage.removeItem(tokenKey)
  sessionStorage.removeItem(expiryKey)
}