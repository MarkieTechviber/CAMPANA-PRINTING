# Migration From PHP/MySQL to Supabase

## What changed
The active application no longer calls the PHP API endpoints. The frontend now uses `@supabase/supabase-js` through `src/api/client.ts`.

## Old backend
Old files are kept under:

```text
legacy_php_backend/
```

## Main replacement map

| Old PHP/MySQL area | New Supabase area |
|---|---|
| `api/auth/*.php` | Supabase Auth + `profiles` table |
| `api/orders/*.php` | `orders`, `order_options`, `status_history` tables |
| `api/uploads/*.php` | Supabase Storage `order-files` bucket |
| `api/payments/*.php` | `payments` table + `payment-proofs` bucket |
| `api/messages/*.php` | `order_messages` table |
| `api/inventory/index.php` | `inventory_items` table |
| `api/reports/*.php` | Client-side report service over Supabase data |
| MySQL `users` table | Supabase Auth + `profiles` table |

## Status mapping

| Old UI status | Supabase database value |
|---|---|
| Pending Review | `order_placed` |
| Needs Customer Action | `needs_clarification` |
| In Production / Quality Check | `in_work` |
| Ready for Pickup | `ready_for_pickup` |
| Completed / Released | `completed` |
| Cancelled | `cancelled` |
| Needs Revision / Rework | `rework_needed` |

## Payment mapping

| Old UI payment | Supabase database value |
|---|---|
| Unpaid | `unpaid` |
| Pay In Store | `pay_in_store` |
| Pending Verification | `pending_verification` |
| Paid | `paid` |
| Rejected | `rejected` |
