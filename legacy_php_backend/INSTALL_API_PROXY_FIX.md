CAMPANAS API PROXY FIX

THIS FIX SOLVES THE ERROR:
"The PHP API returned a non-JSON response for /api/auth/login.php"

ROOT CAUSE FOUND:
The project had BOTH vite.config.ts and vite.config.js.
Your Vite dev server was using vite.config.js, and that file DID NOT HAVE THE /api PROXY.
Because of that, the browser requested /api/auth/login.php from Vite itself.
Vite served the raw PHP file as plain text instead of forwarding it to the PHP server.
That is why the frontend received a non-JSON response.

FILES UPDATED:
- vite.config.js
- vite.config.ts
- scripts/dev.mjs
- scripts/check-api.mjs
- INSTALL_API_PROXY_FIX.md
- docu/2026-05-14-real-api-proxy-fix.md

INSTALL:
1. Back up your project.
2. Extract this ZIP into your project root.
3. Allow overwrite.
4. Start XAMPP MySQL.
5. Import database/schema.sql and database/seed.sql if not yet imported.
6. Stop old dev servers.
7. Run:
   npm run dev

TEST:
Open this first:
http://127.0.0.1:8088/api/health.php

Then test through Vite proxy:
http://127.0.0.1:5173/api/health.php

Both should return JSON, not PHP code and not an HTML page.

You can also run:
npm run check:api

EXPECTED SANDBOX RESULT:
In an environment without MySQL, login may return a JSON database error.
That is GOOD because it proves Vite is now forwarding to PHP.
On your PC, once XAMPP MySQL is running and the database exists, login should work.

SEED ADMIN LOGIN:
admin@campanas-printing.test
password
