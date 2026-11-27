import { signOut, isAuthenticated } from '../auth.js'
import { escapeHtml } from '../utils.js'

const navigation = [
  ['Dashboard', '/admin/dashboard.html'],
  ['Messages', '/admin/messages.html'],
  ['Projects', '/admin/projects.html'],
  ['Skills', '/admin/skills.html'],
  ['Certificates', '/admin/certificates.html'],
  ['Achievements', '/admin/achievements.html'],
  ['Profile', '/admin/profile.html'],
]

export function setupAdminPage(title) {
  if (!isAuthenticated()) {
    window.location.replace('/admin/login.html')
    return null
  }

  const root = document.querySelector('#admin-app')
  if (!root) return null
  const currentPath = window.location.pathname
  root.innerHTML = `<div class="admin-layout"><aside class="admin-sidebar"><a class="brand" href="/">MILDRED KURIA<span>.</span></a><p class="admin-sidebar__label">ADMIN PANEL</p><nav aria-label="Admin navigation">${navigation.map(([label, href]) => `<a href="${href}"${currentPath === href ? ' aria-current="page"' : ''}>${escapeHtml(label)}</a>`).join('')}</nav><div class="admin-sidebar__bottom"><a href="/" target="_blank" rel="noreferrer">View portfolio ↗</a><button type="button" data-sign-out>Sign out</button></div></aside><main class="admin-main"><header class="admin-header"><div><p class="eyebrow">Portfolio management</p><h1>${escapeHtml(title)}</h1></div><div class="admin-header__actions"><span class="admin-badge">Administrator</span></div></header><div class="admin-content" id="admin-content"></div></main></div><dialog class="admin-dialog" id="confirm-dialog"><h2>Confirm action</h2><p data-dialog-message></p><div class="admin-dialog__actions"><button class="admin-button" type="button" data-dialog-cancel>Cancel</button><button class="admin-button danger-button" type="button" data-dialog-confirm>Continue</button></div></dialog>`

  root.querySelector('[data-sign-out]')?.addEventListener('click', () => {
    signOut()
    window.location.replace('/admin/login.html')
  })
  return root.querySelector('#admin-content')
}

export function confirmAction(message) {
  const dialog = document.querySelector('#confirm-dialog')
  if (!dialog) return Promise.resolve(window.confirm(message))
  dialog.querySelector('[data-dialog-message]').textContent = message
  return new Promise((resolve) => {
    const cleanup = (result) => {
      dialog.close()
      dialog.querySelector('[data-dialog-cancel]').removeEventListener('click', cancel)
      dialog.querySelector('[data-dialog-confirm]').removeEventListener('click', confirm)
      resolve(result)
    }
    const cancel = () => cleanup(false)
    const confirm = () => cleanup(true)
    dialog.querySelector('[data-dialog-cancel]').addEventListener('click', cancel, { once: true })
    dialog.querySelector('[data-dialog-confirm]').addEventListener('click', confirm, { once: true })
    dialog.showModal()
  })
}