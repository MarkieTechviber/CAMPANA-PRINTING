# Campanas API Server Login Fix

## Problem
The login page shows:

> Unable to reach the API server. Make sure the PHP API is running and the API URL/proxy is configured correctly.

This means the React frontend is running, but the PHP backend is not reachable from the browser request.

## Root cause
The frontend runs at:

```text
http://127.0.0.1:5173
```

But the PHP API must also run at:

```text
http://127.0.0.1:8088
```

The frontend sends requests to `/api/...`, and Vite proxies those requests to the PHP server.

## What this patch changes
- Adds `vite.config.ts` with `/api` proxy to `http://127.0.0.1:8088`.
- Adds `scripts/dev.mjs` so `npm run dev` starts both Vite and the PHP API server.
- Adds `api/health.php` so the backend can be tested directly.
- Adds `.env` and `.env.example` with correct API/proxy defaults.
- Adds `START_CAMPANAS_DEV.bat` for easier Windows startup.
- Improves `src/api/client.ts` error handling.
- Improves `api/config/bootstrap.php` so PHP/MySQL errors return JSON instead of broken HTML.

## How to run
1. Start XAMPP MySQL.
2. Make sure the database exists and schema/seed were imported.
3. Run:

```bash
npm install
npm run dev
```

If PHP is not on PATH:

```bash
set PHP_BIN=C:\xampp\php\php.exe
npm run dev
```

Or double-click:

```text
START_CAMPANAS_DEV.bat
```

## Test backend
Open this in the browser:

```text
http://127.0.0.1:8088/api/health.php
```

Expected success:

```json
{"ok":true,"php":"ok","database":"ok","message":"Campanas PHP API is reachable."}
```

If it says database failed, start MySQL and check `api/config/bootstrap.php` or `.env`.
