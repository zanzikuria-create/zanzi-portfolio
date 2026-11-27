import { initCrudPage } from './crud.js'

const fields = [
	{ name: 'name', label: 'Certificate title', required: true },
	{ name: 'issuer', label: 'Issuing organization', required: true },
	{ name: 'issue_date', label: 'Date issued', type: 'date' },
	{ name: 'category', label: 'Category', type: 'select', options: ['Professional development', 'Web Development', 'Cybersecurity', 'Design', 'Cloud Computing', 'Artificial Intelligence', 'Other'] },
	{ name: 'image_url', label: 'Certificate image', type: 'upload', bucket: 'certificates' },
	{ name: 'credential_url', label: 'Verification link', type: 'url' },
	{ name: 'is_published', label: 'Publish certificate', type: 'checkbox' },
	{ name: 'sort_order', label: 'Display order', type: 'number' },
]

initCrudPage({ title: 'Certificates', singular: 'Certificate', plural: 'Certificates', endpoint: '/certificates', listEndpoint: '/certificates/manage', fields, columns: [fields[0], fields[1], fields[2], fields[6]] })