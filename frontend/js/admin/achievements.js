import { initCrudPage } from './crud.js'

const fields = [
	{ name: 'title', label: 'Achievement title', required: true },
	{ name: 'description', label: 'Description', type: 'textarea' },
	{ name: 'category', label: 'Category', type: 'select', options: ['Achievement', 'Leadership', 'Sports', 'Academic', 'Professional', 'Technical', 'Awards and Recognition', 'Other'] },
	{ name: 'achieved_on', label: 'Date achieved', type: 'date' },
	{ name: 'image_url', label: 'Achievement photo', type: 'upload', bucket: 'achievement-images' },
	{ name: 'is_featured', label: 'Feature on home page', type: 'checkbox' },
	{ name: 'is_published', label: 'Publish achievement', type: 'checkbox' },
	{ name: 'sort_order', label: 'Display order', type: 'number' },
]

initCrudPage({ title: 'Achievements', singular: 'Achievement', plural: 'Achievements', endpoint: '/achievements', listEndpoint: '/achievements/manage', fields, columns: [fields[0], fields[2], fields[3], fields[6]] })