import { getJson } from '../api.js'
import { renderNavbar } from '../components/navbar.js'
import { renderFooter } from '../components/footer.js'
import { displayDate, escapeHtml, safeUrl } from '../utils.js'

renderNavbar()
renderFooter()

const root = document.querySelector('#project-detail')
const projectId = new URLSearchParams(window.location.search).get('id')

function renderProject(project) {
	const screenshots = (project.screenshot_urls ?? []).map((url, index) => `<img src="${escapeHtml(safeUrl(url))}" alt="${escapeHtml(project.title)} screenshot ${index + 1}" loading="lazy" />`).join('')
	const tags = (project.technologies ?? []).map((technology) => `<li>${escapeHtml(technology)}</li>`).join('')
	root.innerHTML = `<header class="page-heading"><p class="eyebrow">${escapeHtml(project.category || 'Project')}${project.created_at ? ` / ${escapeHtml(displayDate(project.created_at))}` : ''}</p><h1>${escapeHtml(project.title)}</h1><p class="intro">${escapeHtml(project.description || '')}</p><div class="hero-actions">${project.repository_url ? `<a class="button button--dark" href="${escapeHtml(safeUrl(project.repository_url))}" target="_blank" rel="noreferrer">GitHub repository ↗</a>` : ''}${project.project_url ? `<a class="text-link" href="${escapeHtml(safeUrl(project.project_url))}" target="_blank" rel="noreferrer">Visit live project ↗</a>` : ''}</div></header>${project.image_url ? `<img class="detail-cover" src="${escapeHtml(safeUrl(project.image_url))}" alt="${escapeHtml(project.title)}" />` : ''}<section class="about-grid section-rule"><div><p class="eyebrow">The problem</p><h2>Why this project?</h2></div><p>${escapeHtml(project.problem || project.description || '')}</p></section><section class="detail-columns"><article><p class="eyebrow">Objectives</p><ul>${(project.objectives ?? []).map((item) => `<li>${escapeHtml(item)}</li>`).join('') || '<li>Objectives to be documented.</li>'}</ul></article><article><p class="eyebrow">Features</p><ul>${(project.features ?? []).map((item) => `<li>${escapeHtml(item)}</li>`).join('') || '<li>Features to be documented.</li>'}</ul></article></section><section class="content-section section-rule"><p class="eyebrow">Built with</p><ul class="tag-list">${tags}</ul>${project.process ? `<div class="process-copy"><h2>Development process</h2><p>${escapeHtml(project.process)}</p></div>` : ''}</section>${screenshots ? `<section class="detail-screenshots">${screenshots}</section>` : ''}`
}

if (!projectId) {
	if (root) root.innerHTML = '<p class="empty-state">Choose a project from the projects page to see its details.</p>'
} else {
	getJson(`/projects/${encodeURIComponent(projectId)}`).then(renderProject).catch(() => {
		if (root) root.innerHTML = '<p class="empty-state">That project could not be found.</p>'
	})
}