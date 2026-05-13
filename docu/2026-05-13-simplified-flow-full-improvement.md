# Campanas Printing Services Simplified Flow + Improvement Patch

## Main Goal

The system now keeps the business logic and tracking features, but the visible customer and admin experience is simpler.

Customer-facing flow:

```text
Place order -> In work -> Ready for pickup -> Completed
```

Admin-facing flow:

```text
Receive order -> Start work -> Request clarification if needed -> Mark ready -> Complete release
```

Payment is handled separately from the work status so online payment proof or pay-in-store choices do not make the order workflow confusing.

## Problems Solved

1. Public admin registration was disabled. Public signup now creates client accounts only.
2. Internal notes are only returned to admins from the order details API.
3. Order statuses are displayed as simple labels in the UI while keeping the old database enum values for safety.
4. Payment status is separated from the visible order work status.
5. Rejected payment proofs no longer trap the order in a dead-end status. Clients can re-upload corrected proof.
6. Admin order actions are reduced to Start Work, Request Clarification, Mark Ready for Pickup, Complete / Release, and Cancel.
7. Admin now has a contact customer panel with phone, email, copy contact, click-to-call, and order messages.
8. Payment verification now updates only payment status and status history.
9. Pay-in-store can be marked paid at the counter.
10. File upload validation now checks file size, extension, and detected MIME type.
11. File storage uses generated filenames and preserves original names only for display.
12. A protected file download endpoint was added for authenticated users.
13. Dashboard, order queue, payment, pickup, reports, timeline, status badges, and order cards were simplified.
14. Reports now include more useful counters such as ready for pickup, rush orders, due today, completed today, needs clarification, and payments to verify.
15. CSV export endpoint and frontend export button were added for orders.

## Important Safety Choice

This patch does not change the database enum values. It maps the old status values to simpler UI labels instead.

Examples:

- `Pending Review` shows as `Order Placed`
- `In Production`, `Quality Check`, and `Needs Revision / Rework` show as `In Work`
- `Needs Customer Action` shows as `Needs Clarification`
- `Completed / Released` shows as `Completed`

This avoids breaking existing records.

## New Backend Files

- `api/uploads/download.php`
- `api/payments/mark-paid.php`
- `api/reports/export-orders.php`

## Key Modified Backend Files

- `api/config/bootstrap.php`
- `api/auth/register.php`
- `api/orders/index.php`
- `api/orders/show.php`
- `api/orders/update-status.php`
- `api/payments/submit-proof.php`
- `api/payments/verify.php`
- `api/uploads/upload.php`
- `api/reports/summary.php`
- `api/messages/create.php`
- `api/orders/internal-notes.php`

## Key Modified Frontend Files

- `src/utils/orderStatus.ts`
- `src/types.ts`
- `src/api/client.ts`
- `src/components/status/StatusBadge.tsx`
- `src/components/status/OrderTimeline.tsx`
- `src/components/orders/OrderCard.tsx`
- `src/pages/public/RegisterPage.tsx`
- `src/pages/client/ClientDashboardPage.tsx`
- `src/pages/client/ClientOrdersPage.tsx`
- `src/pages/client/ClientOrderDetailsPage.tsx`
- `src/pages/client/ClientPaymentPage.tsx`
- `src/pages/client/ClientOrderBuilderPage.tsx`
- `src/pages/admin/AdminDashboardPage.tsx`
- `src/pages/admin/AdminOrderQueuePage.tsx`
- `src/pages/admin/AdminOrderDetailsPage.tsx`
- `src/pages/admin/AdminPaymentsPage.tsx`
- `src/pages/admin/AdminPickupPage.tsx`
- `src/pages/admin/AdminReportsPage.tsx`
- `src/styles.css`
- `README.md`

## Installation

1. Back up the current project folder first.
2. Extract the patch ZIP into the project root.
3. Allow overwrite/replace for matching files.
4. Start MySQL/XAMPP.
5. Run the app normally:

```bash
npm install
npm run dev
```

If PHP is not on PATH:

```bash
set PHP_BIN=C:\xampp\php\php.exe
npm run dev
```

## Testing Checklist

- Client can register.
- Public user cannot create admin account through `/register?role=admin`.
- Client can log in.
- Admin can log in using seeded or manually created admin account.
- Client can place an order.
- Order appears in admin queue.
- Admin can start work.
- Client sees the order as in work.
- Admin can request clarification.
- Client can reply and send it back to staff.
- Admin can mark ready for pickup.
- Claim code appears.
- Client sees pickup notice.
- Pay-in-store can be marked paid by admin.
- Online proof can be uploaded.
- Online proof can be approved.
- Rejected proof can be re-uploaded.
- Admin can complete/release the order.
- Client cannot see internal notes.
- Client cannot access another client order.
- Admin can download uploaded files.
- Reports page loads and CSV export works.
- PHP syntax passes.

## Known Limits

- No database enum migration is included because this patch intentionally avoids risky DB-breaking changes.
- Real SMS/email notifications are not implemented; notification is shown through status, timeline, dashboard, and message panels.
- Real payment gateway integration is not implemented; payment proof and pay-in-store remain the MVP flow.
- File preview is not a full in-browser preview yet; this patch adds protected download first.
