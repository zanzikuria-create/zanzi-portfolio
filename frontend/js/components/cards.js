import { displayDate, escapeHtml, safeUrl } from '../utils.js'

export function projectCard(project) {
  const projectUrl = `/project-details.html?id=${encodeURIComponent(project.id)}`
  const image = project.image_url
    ? `<img src="${escapeHtml(safeUrl(project.image_url))}" alt="${escapeHtml(project.title)} project preview" loading="lazy" />`
    : '<span>Project preview</span>'
  const tags = (project.technologies ?? []).slice(0, 4).map((tag) => `<li>${escapeHtml(tag)}</li>`).join('')
  const links = [
    project.repository_url && `<a class="text-link" href="${escapeHtml(safeUrl(project.repository_url))}" target="_blank" rel="noreferrer">GitHub ↗</a>`,
    project.project_url && `<a class="text-link" href="${escapeHtml(safeUrl(project.project_url))}" target="_blank" rel="noreferrer">Live site ↗</a>`,
  ].filter(Boolean).join('')

  return `<article class="project-card"><a class="project-card__image" href="${projectUrl}" aria-label="View ${escapeHtml(project.title)} details">${image}</a><div class="project-card__body"><div class="project-card__meta"><span>${escapeHtml(project.category || 'Project')}</span>${project.is_featured ? '<span>Featured</span>' : ''}</div><h3><a href="${projectUrl}">${escapeHtml(project.title)}</a></h3><p>${escapeHtml(project.description || '')}</p><ul class="project-tags">${tags}</ul><div class="project-card__footer"><a class="text-link" href="${projectUrl}">View project <span aria-hidden="true">↗</span></a>${links}</div></div></article>`
}

export function achievementCard(item) {
  const image = item.image_url ? `<img class="achievement-item__image" src="${escapeHtml(safeUrl(item.image_url))}" alt="${escapeHtml(item.title)} photo" loading="lazy" />` : ''
  return `<article class="achievement-item">${image}<time>${escapeHtml(displayDate(item.achieved_on))}</time><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.description || '')}</p></article>`
}

export function certificateCard(item) {
  const image = item.image_url ? `<img src="${escapeHtml(safeUrl(item.image_url))}" alt="${escapeHtml(item.name)} certificate" loading="lazy" />` : ''
  const verify = item.credential_url ? `<a class="text-link" href="${escapeHtml(safeUrl(item.credential_url))}" target="_blank" rel="noreferrer">Verify credential ↗</a>` : ''
  return `<article class="certificate-item">${image}<p class="eyebrow">${escapeHtml(item.category || 'Certificate')}</p><h2>${escapeHtml(item.name)}</h2><p>${escapeHtml(item.issuer)}${item.issue_date ? ` · ${escapeHtml(displayDate(item.issue_date))}` : ''}</p>${verify}</article>`
}