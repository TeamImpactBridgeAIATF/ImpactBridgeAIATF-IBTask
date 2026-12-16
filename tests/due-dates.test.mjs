import test from 'node:test'
import assert from 'node:assert/strict'
import { formatDueDate, isOverdue } from '../src/lib/dueDates.js'

test('marks a date before today as overdue, but not today or a future date', () => {
  const now = new Date(2026, 5, 26, 12)

  assert.equal(isOverdue('2026-06-25', now), true)
  assert.equal(isOverdue('2026-06-26', now), false)
  assert.equal(isOverdue('2026-06-27', now), false)
})

test('invalid and missing dates are not overdue or formatted', () => {
  assert.equal(isOverdue('not-a-date'), false)
  assert.equal(isOverdue(null), false)
  assert.equal(formatDueDate('not-a-date'), '')
  assert.equal(formatDueDate(null), '')
})
