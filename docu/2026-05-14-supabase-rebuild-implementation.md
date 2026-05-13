# Campanas Supabase Rebuild Implementation

## Summary
The active backend layer has been rebuilt from PHP/MySQL API calls into Supabase.

## Preserved
- Paperflow UI design
- Client/admin routes
- Simplified order flow
- Order, payment, message, inventory, report, and service logic
- File upload support around 20MB

## Replaced
- PHP API calls were replaced by `src/api/client.ts` using Supabase JS.
- MySQL tables were replaced by Supabase Postgres migration files.
- Local PHP file uploads were replaced by Supabase Storage buckets.
- PHP session tokens were replaced by Supabase Auth sessions.

## Important files
- `src/lib/supabaseClient.ts`
- `src/lib/uploadRules.ts`
- `src/api/client.ts`
- `src/features/auth/AuthContext.tsx`
- `supabase/migrations/001_initial_schema.sql`
- `supabase/migrations/002_rls_policies.sql`
- `supabase/migrations/003_seed_services.sql`

## Test result
The project was tested with:

```bash
npm install
npm run build
```

The build completed successfully in the sandbox after the Supabase migration.
