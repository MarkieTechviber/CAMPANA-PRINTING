# SUPABASE ENV UPDATE NOTES

## What changed
This project is a Vite + React app, not a Next.js app.

The Supabase quickstart snippet you copied uses these Next.js environment variable names:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

Vite normally exposes only variables that start with `VITE_`, so this build now supports both formats.

## Active recommended `.env.local`

```env
VITE_SUPABASE_URL=https://ydwlfgbxxbgyaxpcqowp.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_jayZ1RG2W3HN_RZA3qE_fw_dI2CqgxI
VITE_MAX_UPLOAD_MB=20
```

## Compatibility support
`vite.config.ts` and `vite.config.js` now include:

```ts
envPrefix: ["VITE_", "NEXT_PUBLIC_"]
```

`src/lib/supabaseClient.ts` now reads:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_SUPABASE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Important
Do not use `page.tsx`, `server.ts`, or `middleware.ts` from the Next.js Supabase guide in this Vite project. Those files are for Next.js App Router projects only.

This project uses `@supabase/supabase-js` through:

```text
src/lib/supabaseClient.ts
```

## Install fix
This zip intentionally does not include `package-lock.json`, because an older generated lockfile pointed to an internal sandbox registry. Run:

```powershell
npm config set registry https://registry.npmjs.org/
npm install --registry=https://registry.npmjs.org/
npm run dev
```
