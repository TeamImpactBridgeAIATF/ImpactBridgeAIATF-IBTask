# IBTask frontend

The React frontend for **IBTask**, a to-do list app. Users create an account, organise their work into lists, and tick off items.

## What is built

- **Authentication:** registration (Individual, Business and Medical Professional), login, logout, and sessions that survive a page refresh. Registration and login use the mock or "not connected" adapters until the backend exists.
- **Dashboard:** a greeting, open and completed totals, and a card for each list with its open and done counts and a progress bar. An empty state for new users.
- **Lists:** create, rename, and delete (with a confirmation dialog), and open any of your own lists.
- **Items:** add, edit, tick done or not done, and delete. Open items appear first, and completed items are struck through in a separate section. Filter by All, Open or Done.
- **Responsive layout:** a sidebar on desktop and a menu drawer on mobile, built from the Figma design tokens.

## What is not built yet

- Reordering items, clearing completed items, due dates, dark mode and list sharing.
- Settings and security, password reset and email verification (later authentication stages).
- Connection to the real backend is built, but production deployment needs HTTPS and cookie settings. See [docs/BACKEND_INTEGRATION.md](docs/BACKEND_INTEGRATION.md).

## Stack

React 19, Vite 8, React Router 8, Tailwind CSS 3, lucide-react. There are no other runtime dependencies.

## Setup

You need Node.js 20 or newer.

```bash
npm install
cp .env.example .env.local
```

Open `.env.local` and set `VITE_AUTH_MODE=mock`. This lets you sign in with any email and password during development.

## Run the app

```bash
npm run dev
```

Open http://localhost:5173. You will see the login page. Sign in with any email and an 8+ character password, for example `maya@example.com` and `password123`.

In development the lists and items are stored in your browser, separately for each user. A notice on each list page says so.

## Run the tests

```bash
node --test tests/auth-logic.test.mjs tests/auth-session.test.mjs tests/todo-logic.test.mjs tests/backend-auth.test.mjs
```

This runs 65 tests. They need no install.

## Build

```bash
npm run build
npm run preview
```

The production build always uses the real backend (`VITE_DATA_MODE` is ignored), never activates the development-only mock sign-in, and does not include the component gallery.

## Environment variables

| Variable | Purpose | Development (recommended) |
|---|---|---|
| `VITE_AUTH_MODE` | `backend` (real server), `mock` (demo) or empty (not connected) | `backend` |
| `VITE_DATA_MODE` | `api` (real server) or `dev` (browser storage) | `api` |
| `VITE_API_BASE_URL` | The address the browser calls | `http://localhost:5173` |
| `BACKEND_ORIGIN` | Where the development server forwards `/api` requests | the backend address |
| `VITE_TERMS_URL`, `VITE_PRIVACY_URL` | Legal links, awaiting the official URLs | empty |

Production builds ignore `VITE_DATA_MODE=dev` and `VITE_AUTH_MODE=mock`. See `docs/BACKEND_INTEGRATION.md`.

## Project structure

```
src/
  components/
    app/          sidebar and page shell for signed-in pages
    auth/         login, registration and route guard pieces
    common/       empty states and the development-data notice
    items/        item row, add form and filter tabs
    lists/        list card and create or rename dialog
    ui/           shared design-system components (buttons, fields, dialogs)
  config/         environment-driven switches (auth mode, data mode, API address)
  context/        global sign-in state (AuthProvider and its reducer)
  features/       hooks that load and change lists and items
  hooks/          useAuth
  lib/            pure rules: counts, sorting, filtering, validation, storage
  pages/          dashboard, list page, login, registration
  services/
    api/          the HTTP client, the one place that talks to the network
    data/         the data adapters: development store, backend, and todoService
tests/            node:test suites
docs/             backend integration guide
```

## Where to change things

- **Switch the data source:** `src/services/data/todoService.js` is the only file that chooses between the development store and the backend.
- **Connect the backend:** see `docs/BACKEND_INTEGRATION.md`.
- **Design tokens and colours:** `tailwind.config.js`. Do not hard-code hex values in components.

## Known issues

- Each list's open count is calculated by fetching its items. This is slow with many lists until the backend returns counts on the list.
- Development data lives in one browser and is not shared between devices, by design.
- The backend endpoints and response shapes are proposals until the backend developer confirms them.
