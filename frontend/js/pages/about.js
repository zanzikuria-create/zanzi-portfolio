import { getJson } from '../api.js'
import { renderNavbar } from '../components/navbar.js'
import { renderFooter } from '../components/footer.js'
import { achievementCard } from '../components/cards.js'
import { escapeHtml } from '../utils.js'

renderNavbar()
renderFooter()

function renderTimeline(root, entries) {
	if (!root || !entries?.length) return
	root.innerHTML = entries.map((entry) => {
		const years = [entry.start_year, entry.graduation_year].filter(Boolean).join(' - ')
		const period = entry.period || years || entry.status || entry.type || ''
		const title = entry.title || entry.role || entry.programme || entry.qualification || ''
		return `<article><p class="eyebrow">${escapeHtml(period)}</p><h3>${escapeHtml(title)}</h3><p>${escapeHtml(entry.organization || entry.institution || '')}</p><p>${escapeHtml(entry.description || '')}</p></article>`
	}).join('')
}

async function loadAbout() {
	const [profileResult, achievementResult] = await Promise.allSettled([getJson('/profile'), getJson('/achievements')])
	if (profileResult.status === 'fulfilled') {
		const profile = profileResult.value
		const intro = document.querySelector('#about-bio')
		if (intro && profile.bio) intro.textContent = profile.bio
		const location = document.querySelector('#about-location')
		if (location && profile.location) location.textContent = profile.location
		renderTimeline(document.querySelector('#education-list'), profile.education)
		renderTimeline(document.querySelector('#experience-list'), profile.experience?.filter((item) => item.type !== 'leadership'))
		renderTimeline(document.querySelector('#leadership-list'), profile.experience?.filter((item) => item.type === 'leadership'))

		const hobbies = document.querySelector('#hobbies-list')
		if (hobbies && profile.hobbies?.length) hobbies.innerHTML = profile.hobbies.map((hobby) => `<li>${escapeHtml(hobby)}</li>`).join('')
		const interests = document.querySelector('#interests-list')
		if (interests && profile.interests?.length) interests.innerHTML = profile.interests.map((interest) => `<li>${escapeHtml(interest)}</li>`).join('')
		const services = document.querySelector('#services-list')
		if (services && profile.services?.length) services.innerHTML = profile.services.map((service) => `<article class="service-item"><h3>${escapeHtml(service.title)}</h3><p>${escapeHtml(service.description || '')}</p></article>`).join('')
	}

	const root = document.querySelector('#about-achievements')
	if (root && achievementResult.status === 'fulfilled') {
		const featured = achievementResult.value.filter((item) => item.is_featured)
		root.innerHTML = featured.length ? featured.map(achievementCard).join('') : '<p class="empty-state">Achievements will appear here as they are added.</p>'
	}
}

loadAbout().catch((error) => console.error('Unable to load profile content', error))