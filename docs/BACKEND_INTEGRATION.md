# IBList – Backend Integration Documentation

## 1. Overview

IBList uses Supabase as its backend infrastructure.

Supabase provides:

- PostgreSQL database.
- Authentication services.
- Automatically generated Data API.
- Row Level Security.
- Database management.

The application communicates directly with Supabase through the Supabase JavaScript SDK.

A separate Express, FastAPI, or Node.js backend server is not required for the current implementation.

## 2. Technology Stack

| Component | Technology |
|---|---|
| Frontend | React |
| Routing | React Router |
| Styling | Tailwind CSS |
| Backend | Supabase |
| Database | PostgreSQL |
| Authentication | Supabase Auth |
| Deployment | Netlify |
| Version Control | GitHub |

## 3. Database Structure

The application uses two main database tables.

### Lists table

| Column | Type | Description |
|---|---|---|
| id | UUID | Unique list identifier |
| user_id | UUID | Owner of the list |
| name | TEXT | List name |
| created_at | TIMESTAMPTZ | Creation date |

### Items table

| Column | Type | Description |
|---|---|---|
| id | UUID | Unique item identifier |
| list_id | UUID | Associated list |
| user_id | UUID | Owner of the item |
| text | TEXT | Item description |
| is_done | BOOLEAN | Completion status |
| created_at | TIMESTAMPTZ | Creation date |

## 4. Database Relationships

- Each list belongs to one authenticated user.
- Each item belongs to one authenticated user.
- Each item belongs to a list.
- Deleting a list automatically deletes its associated items.

## 5. Row Level Security

RLS is enabled on both `lists` and `items`.

The database uses the authenticated user's Supabase ID (`auth.uid()`) to control access.

Policies restrict users to their own records.

This prevents users from accessing or modifying another user's lists and items.

## 6. Frontend Integration

The Supabase client is located at:

`src/lib/supabaseClient.js`

The application uses the client to communicate with the database.

Data operations are organized through:

- `src/services/data/todoService.js`
- `src/features/lists/useListsOverview.js`
- `src/features/items/useListDetail.js`

## 7. List Operations

The application supports:

- Creating lists.
- Retrieving a user's lists.
- Renaming lists.
- Deleting lists.
- Displaying item counts.

## 8. Item Operations

The application supports:

- Adding items.
- Retrieving items belonging to a list.
- Editing item descriptions.
- Marking items as completed.
- Reopening completed items.
- Deleting items.

## 9. Data Security

Database security is enforced through Supabase Row Level Security rather than trusting frontend-supplied user information.

The database checks the authenticated user's identity before allowing access to records.

The frontend uses the publishable key, while database access is restricted by RLS policies.

## 10. Environment Variables

Create a `.env` file in the frontend project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

For Netlify deployment, configure the same variables under Project Configuration → Environment Variables.

## 11. Deployment

The frontend is deployed using Netlify.

Build command:

```bash
npm run build
```

Publish directory:

```text
dist
```

The application uses HTTPS through its deployment platform.

## 12. Local Development

Clone the repository:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Install dependencies:

```bash
npm install
```

Configure the environment variables in `.env`.

Start the development server:

```bash
npm run dev
```

Build the application:

```bash
npm run build
```

## 13. Conclusion

IBList uses Supabase as a managed backend solution, combining PostgreSQL, authentication, and database security.

This architecture reduces backend infrastructure complexity while providing persistent, account-specific task management.