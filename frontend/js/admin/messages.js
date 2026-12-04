import { apiRequest, getJson, sendJson } from '../api.js'
import { confirmAction, setupAdminPage } from './layout.js'
import { displayDate, escapeHtml } from '../utils.js'
import { notify } from '../components/notifications.js'

const root = setupAdminPage('Messages')
let messages = []

function replyMailto(message) {
	const recipient = encodeURIComponent(message.email).replace(/%40/gi, '@')
	const subject = message.subject.toLowerCase().startsWith('re:') ? message.subject : `Re: ${message.subject}`
	const body = `Hi ${message.name},\n\n`
	return `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

function renderMessages() {
	const body = document.querySelector('#message-rows')
	if (!body) return
	body.innerHTML = messages.length ? messages.map((message) => `<tr><td>${escapeHtml(message.name)}<br /><span class="muted-copy">${escapeHtml(message.email)}</span></td><td><strong>${escapeHtml(message.subject)}</strong><p class="admin-message${message.is_read ? '' : ' is-unread'}">${escapeHtml(message.message)}</p></td><td>${escapeHtml(displayDate(message.created_at))}<br /><span class="admin-badge">${message.is_replied ? 'Replied' : message.is_read ? 'Read' : 'Unread'}</span></td><td><div class="admin-actions"><a href="${escapeHtml(replyMailto(message))}">Reply by email</a><button type="button" data-action="read" data-id="${escapeHtml(message.id)}">${message.is_read ? 'Mark unread' : 'Mark read'}</button><button type="button" data-action="replied" data-id="${escapeHtml(message.id)}">${message.is_replied ? 'Undo replied' : 'Mark replied'}</button><button class="danger-button" type="button" data-action="delete" data-id="${escapeHtml(message.id)}">Delete</button></div></td></tr>`).join('') : '<tr><td colspan="4" class="admin-empty">No messages received yet.</td></tr>'
}

async function loadMessages(filter = 'all') {
	messages = filter === 'all' ? await getJson('/contact/messages') : await getJson(`/contact/messages?is_read=${filter === 'read'}`)
	renderMessages()
}

if (root) {
	root.innerHTML = '<section class="admin-section"><div class="project-toolbar"><p>Visitor messages are stored privately and only visible to signed-in administrators.</p><label class="filter-control">Filter <select id="message-filter"><option value="all">All messages</option><option value="unread">Unread</option><option value="read">Read</option></select></label></div><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>From</th><th>Message</th><th>Received</th><th>Actions</th></tr></thead><tbody id="message-rows"></tbody></table></div></section>'
	document.querySelector('#message-filter').addEventListener('change', (event) => loadMessages(event.target.value).catch((error) => notify(error.message, 'error')))
	document.querySelector('#message-rows').addEventListener('click', async (event) => {
		const button = event.target.closest('[data-action]')
		if (!button) return
		const message = messages.find((item) => item.id === button.dataset.id)
		if (!message) return
		try {
			if (button.dataset.action === 'delete') {
				if (!await confirmAction('Delete this visitor message permanently?')) return
				await apiRequest(`/contact/messages/${encodeURIComponent(message.id)}`, { method: 'DELETE' })
			} else {
				const values = button.dataset.action === 'read' ? { is_read: !message.is_read } : { is_replied: !message.is_replied }
				await sendJson(`/contact/messages/${encodeURIComponent(message.id)}`, 'PATCH', values)
			}
			await loadMessages(document.querySelector('#message-filter').value)
			notify('Message updated.', 'success')
		} catch (error) {
			notify(error.message, 'error')
		}
	})
	loadMessages().catch((error) => notify(error.message, 'error'))
}