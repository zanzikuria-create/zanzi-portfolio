import '@fortawesome/fontawesome-free/css/all.min.css'

const categoryIcons = {
  programming: 'fa-solid fa-code',
  frontend: 'fa-solid fa-laptop-code',
  backend: 'fa-solid fa-server',
  database: 'fa-solid fa-database',
  cybersecurity: 'fa-solid fa-shield-halved',
  'development tools': 'fa-solid fa-screwdriver-wrench',
  design: 'fa-solid fa-pen-ruler',
  general: 'fa-solid fa-lightbulb',
}

export function skillIconClass(category = 'General') {
  const key = category.trim().toLowerCase()
  return categoryIcons[key] ?? categoryIcons.general
}

export function skillIconMarkup(category = 'General') {
  return `<i class="${skillIconClass(category)}" aria-hidden="true"></i>`
}