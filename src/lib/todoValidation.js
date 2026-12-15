// Validation for list names and item text. Limits follow the backend plan (names 120, items 500).
export const LIST_NAME_MAX = 120
export const ITEM_TEXT_MAX = 500

export function getListNameError(name) {
  const value = name.trim()
  if (!value) return 'Enter a list name'
  if (value.length > LIST_NAME_MAX) return `List names must be ${LIST_NAME_MAX} characters or fewer`
  return ''
}

export function getItemTextError(text) {
  const value = text.trim()
  if (!value) return 'Enter what you need to do'
  if (value.length > ITEM_TEXT_MAX) return `Items must be ${ITEM_TEXT_MAX} characters or fewer`
  return ''
}
