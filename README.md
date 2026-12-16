# IBTask frontend

The React frontend for **IBTask**, a to-do list app. Users create an account, organise their work into lists, and tick off items.

## Features

- Supabase email/password authentication, password recovery, optional Google/GitHub OAuth, and settings including password change and account deletion.
- Lists and tasks with All/Open/Done filters, due dates and overdue styling, keyboard/drag reordering, and clear-completed.
- Owner-controlled list sharing with registered users and view-only or edit access.
- Per-list persistent countdown timers with start, pause, reset, and browser notification permission.
- Persistent dark/light mode, responsive accessible controls, and an installable PWA with an offline app shell.
- Existing dashboard, list, and task workflows are retained.

## Stack

React 19, Vite 8, React Router 8, Tailwind CSS 3, lucide-react. There are no other runtime dependencies.

## Setup

You need Node.js 22 or newer.

```bash
npm install
```

On Windows, copy `.env.example` to `.env.local` with:

```powershell
Copy-Item .env.example .env.local
```

Open `.env.local` and set the Supabase project URL and publishable key. These are public frontend credentials; never put a Supabase service-role key in a `VITE_*` variable.

## Run the app

```bash
npm run dev
```

Open http://localhost:5173. Supabase Auth email redirect URLs should include your local origin (`http://localhost:5173`) and `/reset-password`. Google/GitHub sign-in also requires enabling the provider and configuring its callback URL in Supabase.

## Run the tests

```bash
npm test
```

## Build

```bash
npm run build
npm run preview
```

The production build always uses the real backend (`VITE_DATA_MODE` is ignored), never activates the development-only mock sign-in, and does not include the component gallery.

## Environment variables

| Variable | Purpose | Development (recommended) |
|---|---|---|
| Variable | Where it belongs | Purpose |
|---|---|---|
| `VITE_SUPABASE_URL` | Local `.env.local` and Netlify build environment | Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Local `.env.local` and Netlify build environment | Supabase publishable/anon key; safe for frontend use with RLS |
| `APP_ORIGIN` | Supabase Edge Function secret | Exact production Netlify origin allowed to call account deletion |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Edge Function secret only | Server-side account/data deletion; never put in Netlify or frontend variables |

### Database migration and Edge Function deployment

No live database or Edge Function is changed by building this project. The migration is [20260626000100_task_sharing_timers.sql](./supabase/migrations/20260626000100_task_sharing_timers.sql). It adds task due-date/order columns, share/timer tables, RLS policies and checked RPC functions. It does not drop tables, delete rows, or replace existing policies; it assigns initial task positions based on their existing creation order.

1. Back up your Supabase project and check its existing `lists` and `items` columns/policies. Review the migration first; schema-specific assumptions are `lists.user_id`, `items.user_id`, `items.list_id`, `items.is_done`, `items.created_at`, UUID row IDs.
2. From the project folder, install/login/link the CLI and review the migration plan:

   ```powershell
   npx supabase login
   npx supabase link --project-ref <PROJECT_REF>
   npx supabase db push --dry-run
   ```

3. Only after you personally approve the preview, apply the migration:

   ```powershell
   npx supabase db push
   ```

4. In Supabase Dashboard → Edge Functions → Secrets, set `APP_ORIGIN` to the exact Netlify site origin (for example `https://your-site.netlify.app`) and `SUPABASE_SERVICE_ROLE_KEY` to the project's service-role key. Do not expose that key to the browser or Netlify.
5. Deploy the function after secrets are set:

   ```powershell
   npx supabase functions deploy delete-account --project-ref <PROJECT_REF>
   ```

The function validates the caller's access token, deletes only that user's authored tasks, owned lists and share records, then deletes that Auth user. Review/backup first; account deletion itself is permanent.

6. Only after the database migration succeeds, deploy the frontend. Set only `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in Netlify's build environment. Set Supabase Auth Site URL and redirect allow-list entries for the production Netlify origin, `/reset-password`, and `/dashboard`. OAuth also needs provider credentials configured in Supabase.

CI runs the test suite and a production Vite build on pushes and pull requests.

## Project structure

```
src/
  components/
    app/          sidebar and page shell for signed-in pages
    auth/         login, registration and route guard pieces
    common/       empty states and the development-data notice
    items/        item row, add form and filter tabs
    lists/        list card, sharing, timer and create/rename dialog
    ui/           shared design-system components (buttons, fields, dialogs)
  config/         environment-driven switches (auth mode, data mode, API address)
  context/        global sign-in state (AuthProvider and its reducer)
  features/       hooks that load and change lists and items
  hooks/          useAuth
  lib/            pure rules: counts, sorting, filtering, validation, storage
  pages/          dashboard, lists, settings/security and authentication pages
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

## Offline behavior

The PWA caches the static application shell and built assets only. Supabase authentication and task data require a network connection; user data is intentionally not cached in the service worker.
