import { getJson } from '../api.js'
import { renderNavbar } from '../components/navbar.js'
import { renderFooter } from '../components/footer.js'
import { certificateCard } from '../components/cards.js'
import { escapeHtml } from '../utils.js'

renderNavbar()
renderFooter()

const root = document.querySelector('#certificates-list')
let certificates = []
let activeCategory = 'all'

function renderCertificates() {
	const filtered = certificates.filter((item) => activeCategory === 'all' || item.category === activeCategory)
	if (root) root.innerHTML = filtered.length ? filtered.map(certificateCard).join('') : '<p class="empty-state">No certificates in this category yet.</p>'
}

getJson('/certificates').then((items) => {
	certificates = items
	const categories = [...new Set(items.map((item) => item.category).filter(Boolean))]
	const controls = document.querySelector('#certificate-categories')
	if (controls) controls.innerHTML = ['All certificates', ...categories].map((category, index) => {
		const value = index === 0 ? 'all' : category
		return `<button class="filter-chip${index === 0 ? ' is-active' : ''}" type="button" data-category="${escapeHtml(value)}">${escapeHtml(category)}</button>`
	}).join('')
	controls?.addEventListener('click', (event) => {
		const button = event.target.closest('[data-category]')
		if (!button) return
		activeCategory = button.dataset.category
		controls.querySelectorAll('.filter-chip').forEach((chip) => chip.classList.toggle('is-active', chip === button))
		renderCertificates()
	})
	renderCertificates()
}).catch(() => {
	if (root) root.innerHTML = '<p class="empty-state">The certificate collection is unavailable right now.</p>'
})