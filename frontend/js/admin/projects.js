import { initCrudPage } from './crud.js'

const fields = [
	{ name: 'title', label: 'Project title', required: true },
	{ name: 'category', label: 'Category', type: 'select', options: ['General', 'Web Development', 'Software Development', 'Academic Project', 'Personal Project', 'Sports Technology', 'Other'] },
	{ name: 'description', label: 'Description', type: 'textarea', rows: 4 },
	{ name: 'technologies', label: 'Technologies', type: 'array' },
	{ name: 'image_url', label: 'Homepage project image', type: 'upload', bucket: 'project-images' },
	{ name: 'screenshot_urls', label: 'Project screenshots', type: 'uploads', bucket: 'project-images' },
	{ name: 'repository_url', label: 'GitHub repository', type: 'url' },
	{ name: 'project_url', label: 'Live project URL', type: 'url' },
	{ name: 'problem', label: 'Problem being solved', type: 'textarea' },
	{ name: 'objectives', label: 'Objectives', type: 'array' },
	{ name: 'features', label: 'Features', type: 'array' },
	{ name: 'process', label: 'Development process', type: 'textarea', rows: 5 },
	{ name: 'is_featured', label: 'Feature on home page', type: 'checkbox' },
	{ name: 'is_published', label: 'Publish project', type: 'checkbox' },
	{ name: 'sort_order', label: 'Display order', type: 'number' },
]

initCrudPage({
	title: 'Projects',
	singular: 'Project',
	plural: 'Projects',
	endpoint: '/projects',
	listEndpoint: '/projects/manage',
	fields,
	columns: [fields[0], fields[1], fields[13], fields[12]],
})