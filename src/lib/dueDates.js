export function isOverdue(dueDate, now = new Date()) {
  if (!dueDate) return false
  const parsed = new Date(`${dueDate}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return false
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return parsed < today
}

export function formatDueDate(dueDate) {
  if (!dueDate) return ''
  const parsed = new Date(`${dueDate}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return ''
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(parsed)
}
