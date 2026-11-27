import { apiRequest, getJson, sendJson } from '../api.js'
import { notify } from '../components/notifications.js'
import { renderProfileLinks, socialIconMarkup } from '../components/social-links.js'
import { escapeHtml } from '../utils.js'
import { setupAdminPage } from './layout.js'

const root = setupAdminPage('My Profile')
const jsonFields = ['education', 'experience', 'services']
const collectionDefinitions = {
  education: {
    label: 'Education',
    addLabel: 'Add education',
    fields: [
      { name: 'institution', label: 'Institution', required: true },
      { name: 'programme', label: 'Degree or programme', required: true },
      { name: 'description', label: 'Course description', type: 'textarea' },
      { name: 'start_year', label: 'Start year', type: 'number' },
      { name: 'graduation_year', label: 'Expected graduation year', type: 'number' },
      { name: 'status', label: 'Education status', type: 'select', options: [
        { value: 'in_progress', label: 'In progress' },
        { value: 'expected', label: 'Expected graduation' },
        { value: 'completed', label: 'Completed' },
        { value: 'paused', label: 'Paused' },
      ] },
    ],
  },
  experience: {
    label: 'Experience',
    addLabel: 'Add experience',
    fields: [
      { name: 'role', label: 'Role or position', required: true },
      { name: 'organization', label: 'Organization' },
      { name: 'type', label: 'Experience type', type: 'select', options: [
        { value: 'work', label: 'Work experience' },
        { value: 'internship', label: 'Internship' },
        { value: 'leadership', label: 'Leadership' },
        { value: 'volunteer', label: 'Volunteer' },
        { value: 'learning', label: 'Learning experience' },
      ] },
      { name: 'period', label: 'Period', placeholder: '2024 - Present' },
      { name: 'description', label: 'Description', type: 'textarea' },
    ],
  },
  services: {
    label: 'Services',
    addLabel: 'Add service',
    fields: [
      { name: 'title', label: 'Service', required: true },
      { name: 'description', label: 'Description', type: 'textarea' },
    ],
  },
}
const socialFields = [
  { key: 'github', label: 'GitHub', placeholder: 'https://github.com/username' },
  { key: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/in/username' },
  { key: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/username' },
  { key: 'tiktok', label: 'TikTok', placeholder: 'https://tiktok.com/@username' },
  { key: 'whatsapp', label: 'WhatsApp', placeholder: 'https://wa.me/254...' },
]

function parseJsonField(value, label) {
  if (!value.trim()) return []
  try {
    const result = JSON.parse(value)
    if (!Array.isArray(result)) throw new Error()
    return result
  } catch {
    throw new Error(`${label} must be a valid JSON array.`)
  }
}

function collectionRowsMarkup(definition, entries = []) {
  const rows = entries.map((entry) => `<fieldset class="profile-collection-item"><legend>${escapeHtml(definition.label)} entry</legend><button class="admin-button profile-collection-item__remove" type="button" data-remove-entry>Remove</button><div class="profile-collection-fields">${definition.fields.map((field) => {
    const value = escapeHtml(entry[field.name] ?? '')
    const required = field.required ? 'required' : ''
    if (field.type === 'select') {
      const options = field.options.map((option) => `<option value="${escapeHtml(option.value)}"${String(entry[field.name] ?? '') === option.value ? ' selected' : ''}>${escapeHtml(option.label)}</option>`).join('')
      return `<label class="admin-field">${escapeHtml(field.label)}<select data-entry-field="${field.name}" ${required}>${options}</select></label>`
    }
    if (field.type === 'textarea') {
      return `<label class="admin-field profile-fields__wide">${escapeHtml(field.label)}<textarea data-entry-field="${field.name}" rows="3" ${required}>${value}</textarea></label>`
    }
    return `<label class="admin-field">${escapeHtml(field.label)}<input data-entry-field="${field.name}" type="${field.type ?? 'text'}" value="${value}" ${required}${field.placeholder ? ` placeholder="${escapeHtml(field.placeholder)}"` : ''} /></label>`
  }).join('')}</div></fieldset>`).join('')
  return rows || '<p class="admin-empty">No entries yet.</p>'
}

function collectionEditorMarkup(collectionName, definition, entries = []) {
  return `<div class="profile-collection-editor" data-collection="${collectionName}"><div class="profile-collection-editor__entries">${collectionRowsMarkup(definition, entries)}</div><button class="admin-button" type="button" data-add-entry="${collectionName}">${definition.addLabel}</button></div>`
}

function readCollectionEntries(collectionName) {
  const definition = collectionDefinitions[collectionName]
  const editor = root.querySelector(`[data-collection="${collectionName}"]`)
  return [...editor.querySelectorAll('.profile-collection-item')].map((row) => Object.fromEntries(
    definition.fields.map((field) => [field.name, row.querySelector(`[data-entry-field="${field.name}"]`).value.trim()]),
  )).filter((entry) => Object.values(entry).some(Boolean))
}

function renderCollectionEditors(profile = {}) {
  for (const [collectionName, definition] of Object.entries(collectionDefinitions)) {
    const backingField = root.querySelector(`[name="${collectionName}"]`)
    const label = backingField.closest('label')
    backingField.hidden = true
    const wrapper = document.createElement('div')
    wrapper.className = 'profile-collection-block'
    const heading = document.createElement('h3')
    heading.textContent = definition.label
    wrapper.append(heading, backingField)
    const editor = document.createElement('div')
    editor.innerHTML = collectionEditorMarkup(collectionName, definition, profile[collectionName] ?? [])
    wrapper.append(editor.firstElementChild)
    label.replaceWith(wrapper)
  }
}

function normalizeSocialLinks(profile) {
  const links = new Map()
  for (const [label, url] of Object.entries(profile.social_links ?? {})) {
    links.set(label.toLowerCase().replace(/[\s_-]/g, ''), url)
  }
  return links
}

function initials(name) {
  return name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join('') || 'MK'
}

if (root) {
  root.innerHTML = `<section class="profile-preview-card"><div class="profile-preview__avatar"><span data-profile-initials>MK</span><img data-profile-preview-image alt="Profile preview" hidden /></div><div class="profile-preview__copy"><p class="eyebrow">Public profile preview</p><h2 data-profile-preview-name>Mildred Kuria</h2><p data-profile-preview-title class="muted-copy">Professional title</p><p data-profile-preview-bio class="profile-preview__bio">Your short biography appears here.</p><p data-profile-preview-location class="muted-copy">Location</p><div class="profile-preview__links" data-profile-preview-links></div></div></section><form class="admin-editor profile-editor" id="profile-form"><section><h2>Personal information</h2><div class="profile-fields"><label class="admin-field">Full name *<input name="name" required maxlength="120" /></label><label class="admin-field">Professional title *<input name="title" required placeholder="Your current role or focus" /></label><label class="admin-field">Additional title<input name="professional_title" placeholder="Specialty or area of interest" /></label><label class="admin-field">Professional email *<input name="email" type="email" autocomplete="email" required placeholder="name@example.com" /></label><label class="admin-field">Phone number<input name="phone" type="tel" autocomplete="tel" placeholder="+254 ..." /></label><label class="admin-field">Location<input name="location" placeholder="City, Country" /></label><label class="admin-field profile-fields__wide">Short biography<textarea name="bio" rows="4" maxlength="1200" placeholder="A short introduction for your portfolio"></textarea></label></div></section><section><h2>Profile photo and CV</h2><div class="profile-fields"><label class="admin-field">Profile photo<input name="profile_image_file" type="file" accept="image/jpeg,image/png,image/webp" data-bucket="profile-images" /><input name="profile_image_url" type="hidden" /><span class="upload-status" data-upload-status="profile-image"></span><button class="admin-button" type="button" data-remove="profile_image_url">Remove profile photo</button></label><label class="admin-field">CV document (PDF)<input name="cv_file" type="file" accept="application/pdf" data-bucket="documents" /><input name="cv_url" type="hidden" /><span class="upload-status" data-upload-status="cv"></span><span class="profile-file-actions"><a class="admin-button" data-cv-preview href="#" target="_blank" rel="noreferrer" hidden>Preview CV</a><button class="admin-button" type="button" data-remove="cv_url">Remove CV</button></span></label></div></section><section><h2>Contact and social profiles</h2><p class="muted-copy">Use complete profile URLs for social sites. Phone is saved separately from your WhatsApp link.</p><div class="profile-social-grid">${socialFields.map((field) => `<label class="admin-field"><span class="profile-social-label">${socialIconMarkup(field.key)}${field.label}</span><input name="social_${field.key}" type="url" inputmode="url" placeholder="${field.placeholder}" /></label>`).join('')}</div></section><section><h2>Education, experience and services</h2><div class="profile-json-grid">${jsonFields.map((field) => `<label class="admin-field">${field[0].toUpperCase()}${field.slice(1)}<textarea name="${field}" rows="6" placeholder='[{"title":"...","period":"...","description":"..."}]'></textarea></label>`).join('')}</div><p class="muted-copy">Enter each collection as a JSON array. Use experience entries with type "leadership" to show them in the leadership section.</p><div class="profile-fields"><label class="admin-field">Professional interests<textarea name="interests" rows="3" placeholder="One interest per line"></textarea></label><label class="admin-field">Hobbies<textarea name="hobbies" rows="3" placeholder="One interest per line"></textarea></label></div></section><div class="profile-form-actions"><button class="button button--dark" type="submit">Save changes <span aria-hidden="true">↗</span></button><button class="admin-button" type="reset">Reset changes</button></div><p class="form-status" id="profile-status" role="status"></p></form>`

  const form = root.querySelector('#profile-form')
  const status = root.querySelector('#profile-status')
  const fields = Object.fromEntries([...form.elements].filter((element) => element.name).map((element) => [element.name, element]))
  let originalProfile = null
  let previewObjectUrl = null

  renderCollectionEditors()

  for (const [name, icon] of [['email', 'email'], ['phone', 'phone']]) {
    const label = fields[name].closest('label')
    const caption = label.firstChild.textContent.trim()
    const iconLabel = document.createElement('span')
    iconLabel.className = 'profile-social-label'
    iconLabel.innerHTML = `${socialIconMarkup(icon)}${caption}`
    label.firstChild.replaceWith(iconLabel)
  }

  function updatePreview() {
    const name = fields.name.value.trim() || 'Mildred Kuria'
    root.querySelector('[data-profile-preview-name]').textContent = name
    root.querySelector('[data-profile-initials]').textContent = initials(name)
    root.querySelector('[data-profile-preview-title]').textContent = fields.professional_title.value || fields.title.value || 'Professional title'
    root.querySelector('[data-profile-preview-bio]').textContent = fields.bio.value || 'Your short biography appears here.'
    root.querySelector('[data-profile-preview-location]').textContent = fields.location.value || 'Location'
    root.querySelector('[data-profile-preview-links]').innerHTML = renderProfileLinks({
      email: fields.email.value,
      phone: fields.phone.value,
      social_links: Object.fromEntries(socialFields.map(({ key, label }) => [label, fields[`social_${key}`].value]).filter(([, url]) => url)),
    })

    const imageUrl = fields.profile_image_url.value
    const image = root.querySelector('[data-profile-preview-image]')
    image.hidden = !imageUrl
    image.src = imageUrl || ''
    root.querySelector('[data-profile-initials]').hidden = Boolean(imageUrl)

    const cvPreview = root.querySelector('[data-cv-preview]')
    cvPreview.href = fields.cv_url.value || '#'
    cvPreview.hidden = !fields.cv_url.value
  }

  function populateProfile(profile) {
    const links = normalizeSocialLinks(profile)
    for (const [name, input] of Object.entries(fields)) {
      if (name.startsWith('social_')) {
        input.value = links.get(name.slice('social_'.length)) ?? ''
      } else if (jsonFields.includes(name)) {
        input.value = JSON.stringify(profile[name] ?? [], null, 2)
      } else if (name === 'hobbies' || name === 'interests') {
        input.value = (profile[name] ?? []).join('\n')
      } else if (name === 'profile_image_url' || name === 'cv_url') {
        input.value = profile[name] ?? ''
      } else if (name !== 'profile_image_file' && name !== 'cv_file') {
        input.value = profile[name] ?? ''
      }
    }
    updatePreview()
  }

  function createSocialLinks() {
    return Object.fromEntries(socialFields.map(({ key, label }) => {
      const value = fields[`social_${key}`].value.trim()
      if (!value) return [label, '']
      let url
      try {
        url = new URL(value)
      } catch {
        throw new Error(`${label} must be a complete URL starting with https://`)
      }
      if (!['http:', 'https:'].includes(url.protocol)) throw new Error(`${label} must use http:// or https://`)
      return [label, url.href]
    }).filter(([, url]) => url))
  }

  getJson('/profile').then((profile) => {
    originalProfile = profile
    populateProfile(profile)
    for (const collectionName of jsonFields) {
      const editor = root.querySelector(`[data-collection="${collectionName}"]`)
      editor.outerHTML = collectionEditorMarkup(collectionName, collectionDefinitions[collectionName], profile[collectionName] ?? [])
    }
  }).catch((error) => {
    if (status) status.textContent = `Profile could not be loaded: ${error.message}`
    updatePreview()
  })

  form.addEventListener('input', (event) => {
    if (event.target.name !== 'profile_image_file' && event.target.name !== 'cv_file') updatePreview()
  })

  form.addEventListener('reset', (event) => {
    event.preventDefault()
    if (originalProfile) {
      populateProfile(originalProfile)
      for (const collectionName of jsonFields) {
        const editor = root.querySelector(`[data-collection="${collectionName}"]`)
        editor.outerHTML = collectionEditorMarkup(collectionName, collectionDefinitions[collectionName], originalProfile[collectionName] ?? [])
      }
    }
  })

  form.addEventListener('click', (event) => {
    const addButton = event.target.closest('[data-add-entry]')
    if (addButton) {
      const collectionName = addButton.dataset.addEntry
      const entries = readCollectionEntries(collectionName)
      entries.push({})
      const editor = root.querySelector(`[data-collection="${collectionName}"]`)
      editor.querySelector('.profile-collection-editor__entries').innerHTML = collectionRowsMarkup(collectionDefinitions[collectionName], entries)
      editor.querySelector('.profile-collection-item:last-of-type input, .profile-collection-item:last-of-type select, .profile-collection-item:last-of-type textarea')?.focus()
      return
    }
    const removeEntry = event.target.closest('[data-remove-entry]')
    if (removeEntry) {
      const row = removeEntry.closest('.profile-collection-item')
      const editor = removeEntry.closest('[data-collection]')
      row.remove()
      if (!editor.querySelector('.profile-collection-item')) editor.querySelector('.profile-collection-editor__entries').innerHTML = '<p class="admin-empty">No entries yet.</p>'
      return
    }
    const button = event.target.closest('[data-remove]')
    if (!button) return
    fields[button.dataset.remove].value = ''
    if (button.dataset.remove === 'profile_image_url' && previewObjectUrl) {
      URL.revokeObjectURL(previewObjectUrl)
      previewObjectUrl = null
    }
    updatePreview()
  })

  form.addEventListener('change', async (event) => {
    const input = event.target
    if (input.type !== 'file' || !input.files?.[0]) return
    const file = input.files[0]
    const isCv = input.name === 'cv_file'
    const allowedTypes = isCv ? ['application/pdf'] : ['image/jpeg', 'image/png', 'image/webp']
    const uploadStatus = input.closest('label').querySelector('.upload-status')
    if (!allowedTypes.includes(file.type) || file.size > 8 * 1024 * 1024) {
      uploadStatus.textContent = 'Choose a supported file no larger than 8 MB.'
      input.value = ''
      return
    }

    const urlField = fields[isCv ? 'cv_url' : 'profile_image_url']
    uploadStatus.textContent = 'Uploading...'
    if (!isCv) {
      if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl)
      previewObjectUrl = URL.createObjectURL(file)
      const image = root.querySelector('[data-profile-preview-image]')
      image.src = previewObjectUrl
      image.hidden = false
      root.querySelector('[data-profile-initials]').hidden = true
    }

    const payload = new FormData()
    payload.append('file', file)
    try {
      const result = await apiRequest(`/storage/${input.dataset.bucket}`, { method: 'POST', body: payload })
      urlField.value = result.url
      uploadStatus.textContent = 'Uploaded. Save changes to apply.'
      if (!isCv && previewObjectUrl) {
        URL.revokeObjectURL(previewObjectUrl)
        previewObjectUrl = null
      }
      updatePreview()
    } catch (error) {
      uploadStatus.textContent = error.message
    }
  })

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    if (!form.reportValidity()) return
    const excludedFields = ['profile_image_file', 'cv_file', ...socialFields.map(({ key }) => `social_${key}`), ...jsonFields]
    const values = Object.fromEntries([...new FormData(form).entries()].filter(([name]) => !excludedFields.includes(name)))
    try {
      values.social_links = createSocialLinks()
      for (const collectionName of jsonFields) {
        fields[collectionName].value = JSON.stringify(readCollectionEntries(collectionName))
        values[collectionName] = parseJsonField(fields[collectionName].value, collectionDefinitions[collectionName].label)
      }
      values.interests = fields.interests.value.split(/\r?\n|,/).map((value) => value.trim()).filter(Boolean)
      values.hobbies = fields.hobbies.value.split(/\r?\n|,/).map((value) => value.trim()).filter(Boolean)
      values.profile_image_url = fields.profile_image_url.value || null
      values.cv_url = fields.cv_url.value || null
      await sendJson('/profile', 'PUT', values)
      originalProfile = values
      if (status) status.textContent = 'Profile saved.'
      notify('Profile saved.', 'success')
    } catch (error) {
      if (status) status.textContent = error.message
      notify(error.message, 'error')
    }
  })
}
