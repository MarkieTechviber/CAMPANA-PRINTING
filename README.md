# Campanas Printing Commission Management Portal

Single web application for client printing requests and admin order management.

## What Is Built

- React + Vite + TypeScript frontend
- Premium warm-light UI with soft palette and motion
- Login and registration with PHP-issued bearer session tokens
- Role-based route protection for public, client, and admin areas
- Client service browsing and step-by-step order builder
- File upload flow for PDF, DOCX, PPTX, JPG, and PNG
- Client order tracking timeline
- Quotation approval and cancellation
- Online payment proof upload and pay-in-store flow
- Order-based client/admin messages
- Admin dashboard, task cards, order queue, queue tabs, and priority labels
- Admin quotation, correction request, payment verification, production, quality check, ready-for-pickup, and release actions
- Ready-for-pickup counter screen with claim codes
- Reports and inventory overview
- Working PHP API matching the planned backend modules
- MySQL schema for users, sessions, services, options, orders, files, quotations, payments, messages, inventory, feedback, and status history

The app is server-backed through the PHP API and MySQL database. Browser local storage stores only the current session token.

## Run The Working App

```bash
npm install
npm run dev
```

`npm run dev` starts both:

- Vite frontend on `http://127.0.0.1:5173/`
- PHP API dev server on `http://127.0.0.1:8088/`

If your PHP executable is not on PATH, set `PHP_BIN` (example for XAMPP):

```bash
set PHP_BIN=C:\xampp\php\php.exe
npm run dev
```

You can also run them separately:

```bash
npm run dev:vite
npm run dev:api
```

Open:

```text
http://127.0.0.1:5173/
```

## Build Check

```bash
npm run build
```

## Seed Accounts

The seeded API password for all seed accounts is:

```text
password
```

## Backend Setup With XAMPP

1. Start MySQL in XAMPP.
2. Open phpMyAdmin.
3. Import `database/schema.sql`.
4. Import `database/seed.sql`.
5. Update `api/config/bootstrap.php` if your MySQL username or password is different.

Default database settings:

```php
DB_HOST = 127.0.0.1
DB_NAME = campanas_printing_portal
DB_USER = root
DB_PASS = ''
```

Seed login password:

```text
password
```

Seed users:

- `admin@campanas-printing.test`

Public registration now creates client accounts only. For safety, create staff/admin accounts manually in the database or through a future admin-only staff manager.

## Connect Frontend To PHP API

Create a local `.env` file based on `.env.example`:

```bash
VITE_API_BASE_URL=/api
VITE_API_PROXY_TARGET=http://127.0.0.1:8088
```

By default the frontend calls `/api/*` and Vite proxies it to `VITE_API_PROXY_TARGET` (default `http://127.0.0.1:8088`). The file `src/api/client.ts` contains the backend request layer for the PHP endpoints.

## API Modules

- `api/auth/login.php`
- `api/auth/register.php`
- `api/auth/me.php`
- `api/auth/logout.php`
- `api/services/index.php`
- `api/orders/index.php`
- `api/orders/show.php`
- `api/orders/update-status.php`
- `api/orders/cancel.php`
- `api/orders/customer-action.php`
- `api/orders/release.php`
- `api/orders/internal-notes.php`
- `api/quotations/create.php`
- `api/quotations/approve.php`
- `api/payments/submit-proof.php`
- `api/payments/verify.php`
- `api/messages/create.php`
- `api/uploads/upload.php`
- `api/feedback/create.php`
- `api/inventory/index.php`
- `api/reports/summary.php`

## Core Order Flow

```text
Customer Places Order
-> Staff Starts Work
-> Staff Requests Clarification if Needed
-> Ready for Pickup
-> Payment Confirmed Online or In Store
-> Completed
```

## Remaining Production Hardening

1. Add admin-managed pricing templates in the database.
2. Add printable receipts and claim slips.
3. Add email or SMS notifications for pickup and customer action alerts.
4. Add stronger production logging before real deployment.
5. Deploy behind Apache instead of the PHP development server.