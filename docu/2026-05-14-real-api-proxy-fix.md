# Real API Proxy Fix

## Problem
The login screen showed:

> The PHP API returned a non-JSON response for /api/auth/login.php

## Real cause
The project contained both `vite.config.ts` and `vite.config.js`.

The TypeScript config had an `/api` proxy, but the JavaScript config only had:

```js
server: {
  port: 5173
}
```

That meant Vite handled `/api/auth/login.php` itself instead of proxying it to the PHP backend at `127.0.0.1:8088`.

The browser then received raw PHP source code or another non-JSON response, causing the frontend login error.

## Fix
Both config files now include the same proxy:

```js
proxy: {
  "/api": {
    target: "http://127.0.0.1:8088",
    changeOrigin: true,
    secure: false
  }
}
```

The dev launcher now explicitly starts Vite using `vite.config.js` so the config source is predictable.

## Sandbox test result
Direct PHP endpoint returned JSON.
Vite `/api` proxy endpoint returned JSON.
This confirms the non-JSON response problem is fixed.

If MySQL is not available, the API returns a JSON database error. That is expected and still proves routing is fixed.
