CAMPANAS API SERVER LOGIN FIX PATCH

THIS PATCH FIXES THE COMMON LOGIN ERROR:
"Unable to reach the API server. Make sure the PHP API is running and the API URL/proxy is configured correctly."

FILES INCLUDED:
- package.json
- vite.config.ts
- .env
- .env.example
- START_CAMPANAS_DEV.bat
- scripts/dev.mjs
- scripts/check-api.mjs
- api/health.php
- api/config/bootstrap.php
- src/api/client.ts
- docu/2026-05-14-api-server-login-fix.md

INSTALL:
1. BACK UP YOUR PROJECT FIRST.
2. EXTRACT THIS ZIP INTO YOUR PROJECT ROOT.
3. ALLOW OVERWRITE.
4. START XAMPP MYSQL.
5. MAKE SURE database/schema.sql AND database/seed.sql WERE IMPORTED.
6. RUN:

   npm install
   npm run dev

IF PHP IS NOT FOUND:

   set PHP_BIN=C:\xampp\php\php.exe
   npm run dev

OR DOUBLE-CLICK:

   START_CAMPANAS_DEV.bat

TEST:
1. OPEN:
   http://127.0.0.1:8088/api/health.php

2. IF IT RETURNS OK, OPEN:
   http://127.0.0.1:5173/

3. LOGIN USING SEED ACCOUNT IF AVAILABLE:
   admin@campanas-printing.test
   password

IMPORTANT:
- THE PHP API SERVER MUST BE RUNNING ON PORT 8088.
- THE FRONTEND MUST BE RUNNING ON PORT 5173.
- MYSQL MUST BE RUNNING IN XAMPP.
