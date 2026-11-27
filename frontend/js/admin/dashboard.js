import { getJson } from '../api.js'
import { displayDate, escapeHtml, safeUrl } from '../utils.js'
import { setupAdminPage } from './layout.js'

const root = setupAdminPage('Dashboard')
if (root) {
	root.innerHTML = `<div class="dashboard-heading"><div><p class="muted-copy">Welcome to your portfolio management dashboard.</p><p class="dashboard-updated" id="dashboard-updated">Not refreshed yet</p></div><div class="admin-header__actions"><a class="admin-button" href="/" target="_blank" rel="noreferrer">View portfolio ↗</a><button class="admin-button" id="dashboard-refresh" type="button">Refresh</button></div></div><section class="admin-stats" id="dashboard-stats" aria-live="polite"></section><div class="dashboard-grid"><section class="admin-section dashboard-panel"><div class="dashboard-panel__heading"><h2>Recent messages</h2><a href="/admin/messages.html">View inbox</a></div><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Sender</th><th>Email</th><th>Subject</th><th>Received</th><th>Status</th><th></th></tr></thead><tbody id="recent-messages"><tr><td colspan="6" class="admin-empty">Loading messages...</td></tr></tbody></table></div></section><section class="admin-section dashboard-panel"><div class="dashboard-panel__heading"><h2>Recent projects</h2><a href="/admin/projects.html">Manage projects</a></div><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Project</th><th>Category</th><th>Status</th><th>Added</th></tr></thead><tbody id="recent-projects"><tr><td colspan="4" class="admin-empty">Loading projects...</td></tr></tbody></table></div></section></div><section class="admin-section dashboard-panel"><div class="dashboard-panel__heading"><h2>Quick actions</h2></div><div class="dashboard-quick-actions"><a href="/admin/projects.html">Add new project <span aria-hidden="true">↗</span></a><a href="/admin/skills.html">Add new skill <span aria-hidden="true">↗</span></a><a href="/admin/certificates.html">Upload certificate <span aria-hidden="true">↗</span></a><a href="/admin/achievements.html">Add achievement <span aria-hidden="true">↗</span></a><a href="/admin/messages.html">View messages <span aria-hidden="true">↗</span></a><a href="/admin/profile.html">Edit profile <span aria-hidden="true">↗</span></a></div></section><section class="admin-section dashboard-system-status"><h2>System status</h2><p><span class="status-indicator" data-api-status></span><span>Backend API</span><strong data-api-status-text>Checking...</strong></p><p><span class="status-indicator" data-db-status></span><span>Supabase data</span><strong data-db-status-text>Checking...</strong></p><p>Portfolio <a href="/" target="_blank" rel="noreferrer">Open live site ↗</a></p></section>`

	async function refreshDashboard() {
		const refresh = root.querySelector('#dashboard-refresh')
		refresh.disabled = true
		refresh.textContent = 'Refreshing...'
		const [healthResult, summaryResult] = await Promise.allSettled([getJson('/health'), getJson('/admin/summary')])
		const apiStatus = root.querySelector('[data-api-status]')
		const apiText = root.querySelector('[data-api-status-text]')
		apiStatus.classList.toggle('is-online', healthResult.status === 'fulfilled' && healthResult.value.status === 'ok')
		apiText.textContent = healthResult.status === 'fulfilled' ? 'Connected' : 'Unavailable'

		const dbStatus = root.querySelector('[data-db-status]')
		const dbText = root.querySelector('[data-db-status-text]')
		dbStatus.classList.toggle('is-online', summaryResult.status === 'fulfilled')
		dbText.textContent = summaryResult.status === 'fulfilled' ? 'Connected' : 'Unavailable'

		if (summaryResult.status === 'fulfilled') {
			const summary = summaryResult.value
			const stats = [
				['Total projects', summary.projects, 'fa-solid fa-folder-open'],
				['Total skills', summary.skills, 'fa-solid fa-wand-magic-sparkles'],
				['Certificates', summary.certificates, 'fa-solid fa-certificate'],
				['Achievements', summary.achievements, 'fa-solid fa-award'],
				['Total messages', summary.messages, 'fa-solid fa-envelope'],
				['Unread messages', summary.unread_messages, 'fa-solid fa-inbox'],
			]
			root.querySelector('#dashboard-stats').innerHTML = stats.map(([label, count, icon]) => `<article class="stat-item"><span class="stat-item__icon"><i class="${icon}" aria-hidden="true"></i></span><span>${escapeHtml(label)}</span><strong>${Number(count)}</strong></article>`).join('')

			const messages = summary.recent_messages ?? []
			root.querySelector('#recent-messages').innerHTML = messages.length
				? messages.map((message) => `<tr><td>${escapeHtml(message.name)}</td><td><a href="mailto:${escapeHtml(message.email)}">${escapeHtml(message.email)}</a></td><td>${escapeHtml(message.subject)}</td><td>${escapeHtml(displayDate(message.created_at))}</td><td><span class="admin-badge">${message.is_read ? 'Read' : 'Unread'}</span></td><td><a class="admin-button" href="/admin/messages.html">Open</a></td></tr>`).join('')
				: '<tr><td colspan="6" class="admin-empty">No messages yet.</td></tr>'

			const projects = summary.recent_projects ?? []
			root.querySelector('#recent-projects').innerHTML = projects.length
				? projects.map((project) => `<tr><td class="dashboard-project-name">${project.image_url ? `<img src="${escapeHtml(safeUrl(project.image_url))}" alt="" loading="lazy" />` : ''}<span>${escapeHtml(project.title)}</span></td><td>${escapeHtml(project.category || 'General')}</td><td><span class="admin-badge">${project.is_published ? 'Published' : 'Draft'}</span></td><td>${escapeHtml(displayDate(project.created_at))}</td></tr>`).join('')
				: '<tr><td colspan="4" class="admin-empty">No projects added yet.</td></tr>'
		} else {
			root.querySelector('#dashboard-stats').innerHTML = '<p class="admin-empty">Dashboard data is unavailable. Check the API and Supabase configuration.</p>'
			root.querySelector('#recent-messages').innerHTML = '<tr><td colspan="6" class="admin-empty">Messages could not be loaded.</td></tr>'
			root.querySelector('#recent-projects').innerHTML = '<tr><td colspan="4" class="admin-empty">Projects could not be loaded.</td></tr>'
		}
		root.querySelector('#dashboard-updated').textContent = `Last refresh: ${new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date())}`
		refresh.disabled = false
		refresh.textContent = 'Refresh'
	}

	root.querySelector('#dashboard-refresh').addEventListener('click', refreshDashboard)
	refreshDashboard()
}