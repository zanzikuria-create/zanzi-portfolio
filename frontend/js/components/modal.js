export function openModal(dialog) {
  if (dialog instanceof HTMLDialogElement && !dialog.open) dialog.showModal()
}

export function closeModal(dialog) {
  if (dialog instanceof HTMLDialogElement && dialog.open) dialog.close()
}