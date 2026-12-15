# IBList – Authentication Documentation

## 1. Overview

IBList uses **Supabase Authentication** to manage user registration, login, logout, and session persistence.

Authentication is handled through the Supabase JavaScript client (`@supabase/supabase-js`). No separate authentication backend server is required.

## 2. Authentication Features

The application supports:

- User registration with full name, email, and password.
- User login with email and password.
- User logout.
- Persistent authentication sessions.
- Email verification.
- Protected application routes.
- Account-specific access to lists and items.

## 3. Technology

- React
- React Router
- Supabase Authentication
- Supabase JavaScript SDK

## 4. Supabase Configuration

The Supabase client is initialized in:

`src/lib/supabaseClient.js`

Environment variables:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Never commit environment secrets to GitHub.

## 5. Registration

Users register using their full name, email address, and password.

The application calls:

```js
supabase.auth.signUp({
  email,
  password,
  options: {
    emailRedirectTo: `${window.location.origin}/auth/verify-email`,
    data: {
      full_name: fullName,
      account_type: accountType || 'individual'
    }
  }
})
```

When email confirmation is enabled, users must verify their email before logging in.

## 6. Login

Users authenticate through:

```js
supabase.auth.signInWithPassword({
  email,
  password
})
```

Supabase validates the credentials and creates an authenticated session.

## 7. Session Management

The application retrieves the current session using:

```js
supabase.auth.getSession()
```

Supabase manages session persistence and token refresh through its client SDK.

The AuthProvider makes authentication information available throughout the application.

## 8. Protected Routes

React Router protects authenticated pages.

Protected pages include:

- `/dashboard`
- `/lists/:listId`
- `/settings`

Unauthenticated visitors are redirected to the login page.

## 9. Logout

Users can log out through:

```js
supabase.auth.signOut()
```

The application clears the authenticated state and redirects users to login.

## 10. Security

IBList uses:

- Supabase-managed password authentication.
- Secure session handling.
- Row Level Security (RLS).
- User-specific database access.
- Environment variables for project configuration.

Users must only be able to access their own lists and items.

## 11. Email Verification

The verification callback is handled by:

`src/pages/VerifyEmailPage.jsx`

The callback route is:

`/auth/verify-email`

The corresponding redirect URL must be configured in Supabase Authentication URL settings.

## 12. Important Notes

The Supabase publishable key is intended for frontend use. Database access must always be protected by correctly configured RLS policies.

Service-role and secret keys must never be exposed in frontend code.