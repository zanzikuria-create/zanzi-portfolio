import { getJson } from '../api.js'
import { achievementCard, projectCard } from '../components/cards.js'
import { renderNavbar } from '../components/navbar.js'
import { renderFooter } from '../components/footer.js'
import { skillIconMarkup } from '../components/skill-icons.js'
import { escapeHtml } from '../utils.js'

renderNavbar()
renderFooter()

async function loadHome() {
	const [profile, projects, skills, achievements] = await Promise.allSettled([
		getJson('/profile'),
		getJson('/projects'),
		getJson('/skills'),
		getJson('/achievements'),
	])

	if (profile.status === 'fulfilled') {
		const intro = document.querySelector('[data-profile-intro]')
		if (intro && profile.value.bio) intro.textContent = profile.value.bio
		const portrait = document.querySelector('[data-profile-image]')
		if (portrait && profile.value.profile_image_url) {
			portrait.src = profile.value.profile_image_url
			portrait.hidden = false
			document.querySelector('[data-hero-note-fallback]')?.setAttribute('hidden', '')
		}
	}

	const projectRoot = document.querySelector('#featured-projects')
	if (projectRoot && projects.status === 'fulfilled') {
		const featured = projects.value.filter((project) => project.is_featured).slice(0, 2)
		projectRoot.innerHTML = featured.length ? featured.map(projectCard).join('') : '<p class="empty-state">Featured projects will appear here as they are published.</p>'
	}

	const skillRoot = document.querySelector('#skills-overview')
	if (skillRoot && skills.status === 'fulfilled') {
		const featuredSkills = skills.value.slice(0, 6)
		skillRoot.innerHTML = featuredSkills.length
			? featuredSkills.map((skill) => `<div class="skill-item"><span class="skill-item__name">${skillIconMarkup(skill.category)} ${escapeHtml(skill.name)}</span><span class="skill-item__category">${escapeHtml(skill.category)}</span></div>`).join('')
			: '<p class="empty-state">Skills will appear here as they are added.</p>'
	}

	const achievementRoot = document.querySelector('#featured-achievements')
	if (achievementRoot && achievements.status === 'fulfilled') {
		const featured = achievements.value.filter((item) => item.is_featured).slice(0, 3)
		achievementRoot.innerHTML = featured.length ? featured.map(achievementCard).join('') : '<p class="empty-state">Featured achievements will appear here as they are added.</p>'
	}
}

loadHome().catch((error) => console.error('Unable to load portfolio content', error))