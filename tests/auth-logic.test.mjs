// Unit tests for the pure authentication logic. No install needed. Run from the project root with:
//   node --test tests/auth-logic.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'

import {
  getConfirmPasswordError,
  getEmailError,
  getNewPasswordError,
  getTermsError,
} from '../src/lib/validation.js'
import { getPasswordStrength } from '../src/lib/passwordStrength.js'
import { AuthError, getAuthErrorMessage } from '../src/services/authErrors.js'
import { mockAuthAdapter } from '../src/services/mockAuthAdapter.js'
import { notConnectedAdapter } from '../src/services/notConnectedAdapter.js'
import { ACCOUNT_TYPES, isAccountType } from '../src/config/accountTypes.js'

test('email validation: empty, invalid and valid', () => {
  assert.equal(getEmailError(''), 'Enter your email address')
  assert.equal(getEmailError('name@'), 'Enter a valid email address')
  assert.equal(getEmailError('maya@example.com'), '')
})

test('new password: empty, too short, and valid', () => {
  assert.equal(getNewPasswordError(''), 'Enter a password')
  assert.equal(getNewPasswordError('abc'), 'Password must be at least 8 characters')
  assert.equal(getNewPasswordError('abcdefgh'), '')
})

test('confirm password: empty and mismatch', () => {
  assert.equal(getConfirmPasswordError('abcdefgh', ''), 'Re-enter your password')
  assert.equal(getConfirmPasswordError('abcdefgh', 'abcdefgi'), 'Passwords do not match')
  assert.equal(getConfirmPasswordError('abcdefgh', 'abcdefgh'), '')
})

test('terms acceptance is required', () => {
  assert.equal(getTermsError(false), 'You must accept the terms')
  assert.equal(getTermsError(true), '')
})

test('password strength levels follow the four Figma labels', () => {
  assert.deepEqual(getPasswordStrength(''), { level: 0, label: '' })
  assert.equal(getPasswordStrength('abc').label, 'Weak')
  assert.equal(getPasswordStrength('abcdefgh').label, 'Weak') // length alone scores one point
  assert.equal(getPasswordStrength('abcdefghijkl').label, 'Fair') // length 12 adds a second point
  assert.equal(getPasswordStrength('Password1').label, 'Good')
  assert.equal(getPasswordStrength('Tr0ub4dor&3!').label, 'Strong')
})

test('account types: Individual, Business and Medical Professional only', () => {
  assert.ok(isAccountType('individual'))
  assert.ok(isAccountType('business'))
  assert.ok(isAccountType('medical_professional'))
  assert.equal(isAccountType('legal_professional'), false) // retired type: unknown routes redirect to step 1
  assert.equal(isAccountType('admin'), false)
  assert.equal(isAccountType('constructor'), false)
  assert.equal(Object.keys(ACCOUNT_TYPES).length, 3)
})

test('no Legal Professional wording remains in account type copy', () => {
  for (const type of Object.values(ACCOUNT_TYPES)) {
    const text = [type.label, type.description, type.stepEyebrow, type.heading, type.subheading].join(' ')
    assert.ok(!/legal/i.test(text), `"${type.value}" still mentions Legal`)
  }
  assert.equal(ACCOUNT_TYPES.medical_professional.label, 'Medical Professional')
})

test('login error messages match the Figma copy', () => {
  assert.equal(getAuthErrorMessage(new AuthError('INVALID_CREDENTIALS'), 'login').text, 'Invalid email or password')
  assert.equal(
    getAuthErrorMessage(new AuthError('UNVERIFIED'), 'login').text,
    'Please verify your email address before logging in.'
  )
  assert.equal(getAuthErrorMessage(new AuthError('UNVERIFIED'), 'login').tone, 'warning')
})

test('duplicate email gives the same generic message as any other rejection (no account enumeration)', () => {
  const duplicate = getAuthErrorMessage(new AuthError('REGISTRATION_FAILED'), 'register')
  assert.equal(
    duplicate.text,
    "We couldn't complete registration. Please check your details and try again."
  )
  assert.ok(!/already|exists|registered/i.test(duplicate.text), 'message must not reveal account existence')
})

test('unknown errors fall back to a generic message', () => {
  assert.equal(getAuthErrorMessage(new Error('boom'), 'login').text, 'Something went wrong. Please try again.')
})

test('not-connected adapter always rejects and never reports success', async () => {
  await assert.rejects(() => notConnectedAdapter.login({ email: 'a@b.co', password: 'x' }), { code: 'NOT_CONNECTED' })
  await assert.rejects(
    () => notConnectedAdapter.register({ email: 'a@b.co', password: 'x' }),
    { code: 'NOT_CONNECTED' }
  )
})

test('mock adapter: default login succeeds, triggers produce each error', async () => {
  const ok = await mockAuthAdapter.login({ email: 'maya@example.com', password: 'anything1' })
  assert.equal(ok.status, 'signed_in')

  await assert.rejects(
    () => mockAuthAdapter.login({ email: 'maya+suspended@example.com', password: 'anything1' }),
    { code: 'SUSPENDED' }
  )
  await assert.rejects(
    () => mockAuthAdapter.login({ email: 'maya+unverified@example.com', password: 'anything1' }),
    { code: 'UNVERIFIED' }
  )
  await assert.rejects(
    () => mockAuthAdapter.login({ email: 'maya@example.com', password: 'wrongpassword' }),
    { code: 'INVALID_CREDENTIALS' }
  )
})

test('mock adapter: registration success and duplicate trigger', async () => {
  const ok = await mockAuthAdapter.register({
    email: 'maya@example.com',
    fullName: 'Maya',
    accountType: 'individual',
    password: 'anything1',
  })
  assert.equal(ok.status, 'verification_sent')
  assert.equal(ok.email, 'maya@example.com')

  await assert.rejects(
    () => mockAuthAdapter.register({ email: 'maya+duplicate@example.com', password: 'anything1' }),
    { code: 'REGISTRATION_FAILED' }
  )
})
