import { getJson, sendJson } from '../api.js'
import { renderNavbar } from '../components/navbar.js'
import { renderFooter } from '../components/footer.js'
import { notify } from '../components/notifications.js'
import { setLoading } from '../components/loader.js'
import { renderProfileLinks } from '../components/social-links.js'
import { safeUrl } from '../utils.js'

renderNavbar()
renderFooter()

const form = document.querySelector('#contact-form')
const status = document.querySelector('#contact-status')

form?.addEventListener('submit', async (event) => {
	event.preventDefault()
	if (!form.reportValidity()) return
	const button = form.querySelector('button[type="submit"]')
	setLoading(button, true)
	if (status) status.textContent = 'Sending your message...'

	const payload = Object.fromEntries(new FormData(form).entries())
	try {
		const response = await sendJson('/contact', 'POST', payload)
		form.reset()
		if (status) status.textContent = response.message
		notify(response.message, 'success')
	} catch (error) {
		if (status) status.textContent = error.message
		notify(error.message, 'error')
	} finally {
		setLoading(button, false)
	}
})

getJson('/profile').then((profile) => {
	const links = document.querySelector('#contact-links')
	if (!links) return
	const items = renderProfileLinks(profile)
	links.innerHTML = items || '<p>Contact details will appear here when available.</p>'
	const cvLink = document.querySelector('[data-cv-link]')
	if (cvLink && profile.cv_url) {
		cvLink.href = safeUrl(profile.cv_url)
		cvLink.hidden = false
	}
}).catch(() => {})