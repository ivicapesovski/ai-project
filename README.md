# Workspace: manager and employee roles

A React app (Vite, TypeScript, Tailwind) that uses Supabase for sign-in and data. There are two roles, manager and employee. Only `@brainster.co` email addresses can sign up. Each new account becomes an employee. Only one manager can exist, and you set that person up in Supabase yourself.

## Set up

1. Create a Supabase project.
2. In **SQL Editor**, run [001_profiles_and_roles.sql](supabase/migrations/001_profiles_and_roles.sql), then [002_restrict_signup_domain.sql](supabase/migrations/002_restrict_signup_domain.sql).
3. Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (from Project Settings → API Keys).
4. `npm install`, then `npm run dev`.

## Make the manager

Sign up in the app with the manager's email address. Then run this in the SQL Editor:

```sql
update public.profiles set role = 'manager' where email = 'manager@example.com';
```

The database allows only one manager. To change who it is, set the current manager back to `employee` first.

## Scripts

- `npm run dev`: start the dev server
- `npm test`: run the tests in `./tests`
- `npm run build`: type-check and build for production

## Where things are

- `src/auth/`: auth context (session and role), route guards, role list, error messages
- `src/components/ui/vesper-glass-auth.tsx`: the login and sign-up card from `examples/auth.md`
- `src/pages/`: login page and the welcome page for each role
- `supabase/migrations/`: the table, trigger and Row Level Security rules
