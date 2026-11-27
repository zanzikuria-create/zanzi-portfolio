import { getJson } from '../api.js'
import { renderNavbar } from '../components/navbar.js'
import { renderFooter } from '../components/footer.js'
import { projectCard } from '../components/cards.js'
import { escapeHtml } from '../utils.js'

renderNavbar()
renderFooter()

const root = document.querySelector('#projects-list')
let projects = []
let activeCategory = 'all'

function renderProjects() {
	if (!root) return
	const query = document.querySelector('#project-search')?.value.trim().toLowerCase() ?? ''
	const filtered = projects.filter((project) => {
		const matchesCategory = activeCategory === 'all' || project.category === activeCategory
		const searchable = `${project.title} ${project.description} ${(project.technologies ?? []).join(' ')}`.toLowerCase()
		return matchesCategory && searchable.includes(query)
	})
	root.innerHTML = filtered.length ? filtered.map(projectCard).join('') : '<p class="empty-state">No projects match your search.</p>'
}

document.querySelector('#project-search')?.addEventListener('input', renderProjects)
getJson('/projects').then((items) => {
	projects = items
	const categories = [...new Set(items.map((project) => project.category).filter(Boolean))]
	const controls = document.querySelector('#project-categories')
	if (controls) controls.innerHTML = ['All work', ...categories].map((category, index) => {
		const value = index === 0 ? 'all' : category
		return `<button class="filter-chip${index === 0 ? ' is-active' : ''}" type="button" data-category="${escapeHtml(value)}">${escapeHtml(category)}</button>`
	}).join('')
	controls?.addEventListener('click', (event) => {
		const button = event.target.closest('[data-category]')
		if (!button) return
		activeCategory = button.dataset.category
		controls.querySelectorAll('.filter-chip').forEach((chip) => chip.classList.toggle('is-active', chip === button))
		renderProjects()
	})
	renderProjects()
}).catch(() => {
	if (root) root.innerHTML = '<p class="empty-state">The project collection is unavailable right now.</p>'
})