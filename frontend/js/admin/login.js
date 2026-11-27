import { signIn, isAuthenticated } from '../auth.js'
import { setLoading } from '../components/loader.js'
import { notify } from '../components/notifications.js'

if (isAuthenticated()) window.location.replace('/admin/dashboard.html')

const form = document.querySelector('#login-form')
const status = document.querySelector('#login-status')

form?.addEventListener('submit', async (event) => {
  event.preventDefault()
  if (!form.reportValidity()) return
  const button = form.querySelector('button[type="submit"]')
  setLoading(button, true)
  if (status) status.textContent = 'Signing in...'
  const values = new FormData(form)
  try {
    await signIn(values.get('email'), values.get('password'))
    window.location.replace('/admin/dashboard.html')
  } catch (error) {
    if (status) status.textContent = error.message
    notify(error.message, 'error')
  } finally {
    setLoading(button, false)
  }
})