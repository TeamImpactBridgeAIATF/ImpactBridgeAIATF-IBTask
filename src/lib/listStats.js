// Pure rules for counting, ordering and filtering items. No React, so they are easy to test.

export const FILTERS = ['all', 'open', 'done']

// Counts for a list of items, used for the "3 open, 1 done" text and the progress bar.
export function summariseItems(items) {
  const total = items.length
  const done = items.filter((item) => item.isDone).length
  return {
    total,
    done,
    open: total - done,
    progress: total === 0 ? 0 : Math.round((done / total) * 100),
  }
}

// Open items first, then completed items. Within each group, keep the manual position order.
export function sortItems(items) {
  return [...items].sort((a, b) => {
    if (a.isDone !== b.isDone) return a.isDone ? 1 : -1
    if (a.position !== b.position) return a.position - b.position
    return String(a.createdAt).localeCompare(String(b.createdAt))
  })
}

export function filterItems(items, filter) {
  if (filter === 'open') return items.filter((item) => !item.isDone)
  if (filter === 'done') return items.filter((item) => item.isDone)
  return items
}
