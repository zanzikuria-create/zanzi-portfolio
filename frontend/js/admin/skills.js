import { initCrudPage } from './crud.js'

const fields = [
	{ name: 'name', label: 'Skill name', required: true },
	{ name: 'category', label: 'Category', type: 'select', iconPreview: true, options: ['General', 'Programming', 'Frontend', 'Backend', 'Database', 'Cybersecurity', 'Development Tools', 'Design'] },
	{ name: 'proficiency', label: 'Proficiency', type: 'select', valueType: 'number', placeholder: 'Choose a level', options: [{ label: 'Beginner (30%)', value: 30 }, { label: 'Intermediate (65%)', value: 65 }, { label: 'Advanced (90%)', value: 90 }] },
	{ name: 'is_learning', label: 'Currently learning', type: 'checkbox' },
	{ name: 'sort_order', label: 'Display order', type: 'number' },
]

initCrudPage({ title: 'Skills', singular: 'Skill', plural: 'Skills', endpoint: '/skills', fields, columns: [fields[0], fields[1], fields[2], fields[3]] })