// Strength is separate from validity. A password can be strong but still too short,
// so the form shows the length rule and the strength meter independently.
// The scoring rules are an assumption until the team confirms them (see Stage 2 notes).

import { MIN_PASSWORD_LENGTH } from './validation.js'

export const STRENGTH_LEVELS = ['Weak', 'Fair', 'Good', 'Strong']

export function getPasswordStrength(password) {
  if (!password) return { level: 0, label: '' }

  let points = 0
  if (password.length >= MIN_PASSWORD_LENGTH) points += 1
  if (password.length >= 12) points += 1
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) points += 1
  if (/\d/.test(password)) points += 1
  if (/[^A-Za-z0-9]/.test(password)) points += 1

  // Map 0–5 points onto the four levels shown in Figma.
  let level
  if (points <= 1) level = 1
  else if (points === 2) level = 2
  else if (points === 3) level = 3
  else level = 4

  return { level, label: STRENGTH_LEVELS[level - 1] }
}
