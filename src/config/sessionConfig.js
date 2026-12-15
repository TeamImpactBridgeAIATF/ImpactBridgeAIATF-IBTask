// Mock session settings. These are PLACEHOLDER values until the backend team defines the real session policy.

// How long a mock session lasts, in milliseconds.
export const SESSION_LIFETIME_MS = {
  standard: 8 * 60 * 60 * 1000, // 8 hours, when "Keep me signed in" is not ticked
  keepSignedIn: 14 * 24 * 60 * 60 * 1000, // 14 days, when "Keep me signed in" is ticked
}

// Keep lifetimes below about 24 days. Browsers cannot schedule longer timers, and the expiry timer relies on this.

// The key used in localStorage for the MOCK session. It holds no password and no token.
export const SESSION_STORAGE_KEY = 'ibtask.mock-session'
