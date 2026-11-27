import { apiRequest, getJson, sendJson } from '../api.js'
import { notify } from '../components/notifications.js'
import { skillIconMarkup } from '../components/skill-icons.js'
import { escapeHtml } from '../utils.js'
import { confirmAction, setupAdminPage } from './layout.js'

function fieldMarkup(field) {
  const id = `field-${field.name}`
  const required = field.required ? 'required' : ''
  if (field.type === 'checkbox') {
    return `<label class="admin-field admin-field--checkbox"><input id="${id}" name="${field.name}" type="checkbox" /><span>${escapeHtml(field.label)}</span></label>`
  }
  if (field.type === 'textarea' || field.type === 'array') {
    return `<label class="admin-field">${escapeHtml(field.label)}<textarea id="${id}" name="${field.name}" rows="${field.rows ?? 3}" ${required} placeholder="${field.type === 'array' ? 'One item per line' : ''}"></textarea></label>`
  }
  if (field.type === 'select') {
    const placeholder = field.placeholder ? `<option value="">${escapeHtml(field.placeholder)}</option>` : ''
    const options = field.options.map((option) => {
      const value = typeof option === 'string' ? option : option.value
      const label = typeof option === 'string' ? option : option.label
      return `<option value="${escapeHtml(value)}">${escapeHtml(label)}</option>`
    }).join('')
    const iconPreview = field.iconPreview ? `<span class="skill-category-preview" data-category-icon>${skillIconMarkup(field.options[0])}<span>${escapeHtml(field.options[0])}</span></span>` : ''
    return `<label class="admin-field">${escapeHtml(field.label)}<select id="${id}" name="${field.name}" ${required}>${placeholder}${options}</select>${iconPreview}</label>`
  }
  if (field.type === 'upload') {
    return `<label class="admin-field">${escapeHtml(field.label)}<input id="${id}" name="${field.name}" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" data-bucket="${escapeHtml(field.bucket)}" /><input type="hidden" name="${field.name}" data-upload-url /><div class="admin-upload-preview" data-upload-preview-wrap><img data-upload-preview alt="${escapeHtml(field.label)} preview" hidden /><a data-upload-file-link target="_blank" rel="noreferrer" hidden>Open file</a><button class="admin-button" type="button" data-clear-upload="${field.name}" hidden>Remove file</button></div><span class="upload-status" data-upload-status></span></label>`
  }
  if (field.type === 'uploads') {
    return `<label class="admin-field">${escapeHtml(field.label)}<input id="${id}" type="file" accept="image/jpeg,image/png,image/webp" multiple data-bucket="${escapeHtml(field.bucket)}" data-multi-field="${field.name}" /><textarea name="${field.name}" rows="3" data-upload-urls placeholder="Uploaded image URLs, one per line"></textarea><div class="admin-upload-gallery" data-upload-gallery></div><span class="upload-status" data-upload-status></span></label>`
  }
  const type = field.type ?? 'text'
  return `<label class="admin-field">${escapeHtml(field.label)}<input id="${id}" name="${field.name}" type="${type}" ${required}${field.min != null ? ` min="${field.min}"` : ''}${field.max != null ? ` max="${field.max}"` : ''} /></label>`
}

function tableCell(record, field) {
  const value = record[field.name]
  if (Array.isArray(value)) return escapeHtml(value.join(', '))
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  return escapeHtml(value ?? '')
}

export function initCrudPage(config) {
  const root = setupAdminPage(config.title)
  if (!root) return
  root.innerHTML = `<div class="admin-crud-grid"><form class="admin-editor" id="crud-form"><h2 id="crud-form-title">Add ${escapeHtml(config.singular)}</h2>${config.fields.map(fieldMarkup).join('')}<div class="admin-editor__actions"><button class="button button--dark" type="submit">Save ${escapeHtml(config.singular.toLowerCase())}</button><button class="admin-button" type="reset">Clear form</button></div></form><section class="admin-section"><div class="project-toolbar"><h2>${escapeHtml(config.title)} list</h2><button class="admin-button" type="button" id="reload-records">Refresh</button></div><div class="admin-table-wrap"><table class="admin-table"><thead><tr>${config.columns.map((field) => `<th>${escapeHtml(field.label)}</th>`).join('')}<th>Actions</th></tr></thead><tbody id="crud-rows"></tbody></table></div></section></div>`

  const form = root.querySelector('#crud-form')
  const body = root.querySelector('#crud-rows')
  let records = []

  function updateCategoryIcon(input) {
    const field = config.fields.find((item) => item.name === input.name && item.iconPreview)
    if (!field) return
    const preview = input.closest('label').querySelector('[data-category-icon]')
    preview.innerHTML = `${skillIconMarkup(input.value)}<span>${escapeHtml(input.selectedOptions[0]?.textContent ?? input.value)}</span>`
  }

  function renderRecords() {
    body.innerHTML = records.length ? records.map((record) => `<tr>${config.columns.map((field) => `<td>${tableCell(record, field)}</td>`).join('')}<td><div class="admin-actions"><button type="button" data-action="edit" data-id="${escapeHtml(record.id)}">Edit</button><button class="danger-button" type="button" data-action="delete" data-id="${escapeHtml(record.id)}">Delete</button></div></td></tr>`).join('') : `<tr><td colspan="${config.columns.length + 1}" class="admin-empty">No ${escapeHtml(config.plural.toLowerCase())} added yet.</td></tr>`
  }

  async function loadRecords() {
    records = await getJson(config.listEndpoint ?? config.endpoint)
    renderRecords()
  }

  function setUploadPreview(fieldName, url) {
    const hiddenInput = form.querySelector(`[name="${fieldName}"][data-upload-url]`)
    const wrap = hiddenInput?.closest('[data-upload-preview-wrap]')
    if (!wrap) return
    const image = wrap.querySelector('[data-upload-preview]')
    const link = wrap.querySelector('[data-upload-file-link]')
    const remove = wrap.querySelector('[data-clear-upload]')
    const isPdf = url?.toLowerCase().split('?')[0].endsWith('.pdf')
    image.hidden = !url || isPdf
    image.src = url && !isPdf ? url : ''
    link.hidden = !url || !isPdf
    link.href = isPdf ? url : '#'
    remove.hidden = !url
  }

  function renderUploadGallery(fieldName, urls) {
    const textarea = form.querySelector(`[name="${fieldName}"][data-upload-urls]`)
    const gallery = textarea?.closest('label')?.querySelector('[data-upload-gallery]')
    if (!gallery) return
    gallery.innerHTML = urls.filter(Boolean).map((url, index) => `<img src="${escapeHtml(url)}" alt="${escapeHtml(fieldName)} preview ${index + 1}" loading="lazy" />`).join('')
  }

  form.addEventListener('reset', () => {
    form.dataset.editId = ''
    root.querySelector('#crud-form-title').textContent = `Add ${config.singular}`
    form.querySelectorAll('[data-upload-url]').forEach((input) => { input.value = '' })
    form.querySelectorAll('[data-clear-upload]').forEach((button) => setUploadPreview(button.dataset.clearUpload, ''))
    form.querySelectorAll('[data-upload-gallery]').forEach((gallery) => { gallery.innerHTML = '' })
  })

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    if (!form.reportValidity()) return
    const values = {}
    for (const field of config.fields) {
      const input = form.elements.namedItem(field.name)
      if (!input) continue
      if (field.type === 'checkbox') values[field.name] = input.checked
      else if (field.type === 'array' || field.type === 'uploads') values[field.name] = input.value.split(/\r?\n|,/).map((value) => value.trim()).filter(Boolean)
      else if (field.type === 'number' || (field.type === 'select' && field.valueType === 'number')) values[field.name] = input.value === '' ? null : Number(input.value)
      else if (field.type !== 'upload') values[field.name] = input.value || null
      else values[field.name] = form.querySelector(`[name="${field.name}"][data-upload-url]`).value || null
    }
    try {
      const id = form.dataset.editId
      await sendJson(id ? `${config.endpoint}/${encodeURIComponent(id)}` : config.endpoint, id ? 'PUT' : 'POST', values)
      form.reset()
      await loadRecords()
      notify(`${config.singular} saved.`, 'success')
    } catch (error) {
      notify(error.message, 'error')
    }
  })

  form.addEventListener('change', async (event) => {
    const input = event.target
    updateCategoryIcon(input)
    if (input.type !== 'file' || !input.files?.length) return
    const status = input.closest('label').querySelector('[data-upload-status]')
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
    if ([...input.files].some((file) => !allowedTypes.includes(file.type) || file.size > 8 * 1024 * 1024)) {
      status.textContent = 'Choose a supported image or PDF no larger than 8 MB.'
      input.value = ''
      return
    }
    status.textContent = 'Uploading...'
    try {
      const uploadFiles = [...input.files]
      const urls = await Promise.all(uploadFiles.map(async (file) => {
        const previewUrl = input.dataset.multiField ? null : URL.createObjectURL(file)
        if (!input.dataset.multiField) setUploadPreview(input.name, previewUrl)
        const payload = new FormData()
        payload.append('file', file)
        const result = await apiRequest(`/storage/${encodeURIComponent(input.dataset.bucket)}`, { method: 'POST', body: payload })
        if (!input.dataset.multiField) {
          setUploadPreview(input.name, result.url)
          URL.revokeObjectURL(previewUrl)
        }
        return result.url
      }))
      if (input.dataset.multiField) {
        const valueField = form.querySelector(`[name="${input.dataset.multiField}"][data-upload-urls]`)
        valueField.value = [...valueField.value.split(/\r?\n/).filter(Boolean), ...urls].join('\n')
        renderUploadGallery(input.dataset.multiField, valueField.value.split(/\r?\n/))
        status.textContent = `${urls.length} image${urls.length === 1 ? '' : 's'} uploaded. Save to apply.`
        input.value = ''
      } else {
        form.querySelector(`[name="${input.name}"][data-upload-url]`).value = urls[0]
        status.textContent = 'Uploaded. Save the form to apply it.'
      }
    } catch (error) {
      if (!input.dataset.multiField) {
        const hiddenInput = form.querySelector(`[name="${input.name}"][data-upload-url]`)
        setUploadPreview(input.name, hiddenInput.value)
      }
      status.textContent = error.message
    }
  })

  form.addEventListener('click', (event) => {
    const button = event.target.closest('[data-clear-upload]')
    if (!button) return
    const fieldName = button.dataset.clearUpload
    form.querySelector(`[name="${fieldName}"][data-upload-url]`).value = ''
    form.querySelector(`[name="${fieldName}"][type="file"]`).value = ''
    setUploadPreview(fieldName, '')
  })

  body.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-action]')
    if (!button) return
    const record = records.find((item) => item.id === button.dataset.id)
    if (!record) return
    if (button.dataset.action === 'edit') {
      form.dataset.editId = record.id
      root.querySelector('#crud-form-title').textContent = `Edit ${config.singular}`
      for (const field of config.fields) {
        const input = form.elements.namedItem(field.name)
        if (!input) continue
        if (field.type === 'checkbox') input.checked = Boolean(record[field.name])
        else if (field.type === 'array' || field.type === 'uploads') input.value = (record[field.name] ?? []).join('\n')
        else if (field.type === 'upload') {
          form.querySelector(`[name="${field.name}"][data-upload-url]`).value = record[field.name] ?? ''
          setUploadPreview(field.name, record[field.name] ?? '')
        }
        else input.value = record[field.name] ?? ''
        updateCategoryIcon(input)
      }
      for (const field of config.fields.filter((item) => item.type === 'uploads')) renderUploadGallery(field.name, record[field.name] ?? [])
      form.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }
    if (!await confirmAction(`Delete this ${config.singular.toLowerCase()} permanently?`)) return
    try {
      await apiRequest(`${config.endpoint}/${encodeURIComponent(record.id)}`, { method: 'DELETE' })
      await loadRecords()
      notify(`${config.singular} deleted.`, 'success')
    } catch (error) {
      notify(error.message, 'error')
    }
  })

  root.querySelector('#reload-records').addEventListener('click', () => loadRecords().catch((error) => notify(error.message, 'error')))
  loadRecords().catch((error) => notify(error.message, 'error'))
}