import '@fortawesome/fontawesome-free/css/all.min.css'
import { escapeHtml, safeUrl } from '../utils.js'

const icons = {
  email: 'fa-solid fa-envelope',
  phone: 'fa-solid fa-phone',
  whatsapp: 'fa-brands fa-whatsapp',
  tiktok: 'fa-brands fa-tiktok',
  instagram: 'fa-brands fa-instagram',
  linkedin: 'fa-brands fa-linkedin-in',
  github: 'fa-brands fa-github',
}

const labels = {
  email: 'Email',
  phone: 'Phone',
  whatsapp: 'WhatsApp',
  tiktok: 'TikTok',
  instagram: 'Instagram',
  linkedin: 'LinkedIn',
  github: 'GitHub',
}

export function socialIconMarkup(key) {
  const normalizedKey = key.toLowerCase().replace(/[\s_-]/g, '')
  return `<i class="${icons[normalizedKey] ?? 'fa-solid fa-arrow-up-right-from-square'}" aria-hidden="true"></i>`
}

export function renderProfileLinks(profile) {
  const links = []
  if (profile.email) {
    links.push({ key: 'email', url: `mailto:${profile.email}`, value: profile.email })
  }
  if (profile.phone) {
    links.push({ key: 'phone', url: `tel:${profile.phone.replace(/[^+\d]/g, '')}`, value: profile.phone })
  }

  for (const [label, url] of Object.entries(profile.social_links ?? {})) {
    if (!url) continue
    const key = label.toLowerCase().replace(/[\s_-]/g, '')
    links.push({ key, url, value: labels[key] ?? label })
  }

  return links.map(({ key, url, value }) => {
    const external = !['email', 'phone'].includes(key)
    const target = external ? ' target="_blank" rel="noreferrer"' : ''
    return `<a class="profile-link" href="${escapeHtml(safeUrl(url))}"${target}>${socialIconMarkup(key)}<span>${escapeHtml(value)}</span></a>`
  }).join('')
}
