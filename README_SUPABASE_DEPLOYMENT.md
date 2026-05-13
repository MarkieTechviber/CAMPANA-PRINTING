# Campanas Printing Services — Supabase Deployment

This version removes the active PHP/MySQL API dependency and uses Supabase for:

- Authentication
- Postgres database
- Private file storage
- Row Level Security
- Client/admin data access

## 1. Create Supabase project
Create a Supabase project, then copy:

- Project URL
- anon public key

## 2. Run SQL migrations
Open Supabase SQL Editor and run these files in order:

1. `supabase/migrations/001_initial_schema.sql`
2. `supabase/migrations/002_rls_policies.sql`
3. `supabase/migrations/003_seed_services.sql`

These create the database tables, private storage buckets, RLS policies, services, and inventory seed data.

## 3. Add environment variables
Create `.env.local` in the project root:

```env
VITE_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
VITE_MAX_UPLOAD_MB=20
```

Never place the Supabase service role key in this frontend project.

## 4. Install and run

```bash
npm install
npm run dev
```

## 5. Create an admin account
Public registration creates client accounts only.

To create an admin:

1. Register normally or create user in Supabase Auth.
2. Go to Supabase Table Editor → `profiles`.
3. Change that user's `role` from `client` to `admin`.
4. Login again.

## 6. Deploy online
Recommended:

- Frontend: Vercel or Netlify
- Backend/database/storage: Supabase

Set the same environment variables in your hosting provider.

## 7. Legacy PHP backend
The old PHP/MySQL backend was moved to `legacy_php_backend/` for reference. The active app no longer calls `/api/*.php`.
