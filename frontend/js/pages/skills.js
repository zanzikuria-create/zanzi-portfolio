import { getJson } from '../api.js'
import { renderNavbar } from '../components/navbar.js'
import { renderFooter } from '../components/footer.js'
import { skillIconMarkup } from '../components/skill-icons.js'
import { escapeHtml } from '../utils.js'

renderNavbar()
renderFooter()

const root = document.querySelector('#skills-list')
let allSkills = []

function renderSkills() {
	if (!root) return
	const learningOnly = document.querySelector('#skill-filter')?.value === 'learning'
	const skills = learningOnly ? allSkills.filter((skill) => skill.is_learning) : allSkills
	if (!skills.length) {
		root.innerHTML = '<p class="empty-state">No skills match this view yet.</p>'
		return
	}
	const groups = Map.groupBy(skills, (skill) => skill.category || 'General')
	root.innerHTML = [...groups].map(([category, items]) => `<section class="skill-group"><h2>${skillIconMarkup(category)} ${escapeHtml(category)}</h2>${items.map((skill) => `<article class="skill-item"><span class="skill-item__name">${skillIconMarkup(skill.category)} ${escapeHtml(skill.name)}</span><span class="skill-item__category">${skill.is_learning ? 'Learning' : skill.proficiency != null ? `${skill.proficiency}%` : ''}</span></article>`).join('')}</section>`).join('')
}

document.querySelector('#skill-filter')?.addEventListener('change', renderSkills)
getJson('/skills').then((skills) => {
	allSkills = skills
	renderSkills()
}).catch(() => {
	if (root) root.innerHTML = '<p class="empty-state">Connect the API to load the skills collection.</p>'
})