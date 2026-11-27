export function notify(message, type = 'info') {
  let region = document.querySelector('#notifications')
  if (!region) {
    region = document.createElement('div')
    region.id = 'notifications'
    region.className = 'notifications'
    region.setAttribute('aria-live', 'polite')
    document.body.append(region)
  }

  const notice = document.createElement('p')
  notice.className = `notification notification--${type}`
  notice.textContent = message
  region.append(notice)
  window.setTimeout(() => notice.remove(), 5000)
}