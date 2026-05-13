# Campanas PaperFlow UI Patch

## Purpose
This patch applies the 2026-style PaperFlow UI direction to the existing Campanas Printing Services project.

The design goal is:

```text
Customer: order fast, track clearly, pick up easily.
Admin: receive order, start work, clarify, mark ready, complete.
System: keep files, payments, messages, status history, reports, and inventory tracked in the background.
```

## How to install
1. Back up your current project folder first.
2. Extract this ZIP into the root of your project.
3. Allow files to overwrite when prompted.
4. Run your normal development command:

```bash
npm install
npm run dev
```

If PHP is not on PATH, use your existing XAMPP/PHP startup process.

## Main UI changes
- Adds a PaperFlow sidebar with icon navigation.
- Adds a top workspace strip to show the simple flow.
- Updates public home page to match the simplified order message.
- Updates login page to remove public staff registration messaging.
- Updates loading and empty states with visual icons.
- Updates service cards for clearer customer order entry.
- Updates global CSS tokens to ink blue, print orange, warm paper white, rounded cards, readable spacing, and stronger focus states.
- Keeps the simplified order system and backend fixes from the previous full improvement patch.

## Important files touched
- `src/styles.css`
- `src/components/layout/AppLayout.tsx`
- `src/components/layout/AdminLayout.tsx`
- `src/components/layout/ClientLayout.tsx`
- `src/components/common/PageHeader.tsx`
- `src/components/common/EmptyState.tsx`
- `src/components/common/LoadingState.tsx`
- `src/pages/public/PublicHomePage.tsx`
- `src/pages/public/LoginPage.tsx`
- `src/pages/client/ClientServicesPage.tsx`
- `src/pages/admin/AdminServicesPage.tsx`

## Included from the previous improvement patch
This ZIP also keeps the simplified flow implementation:
- Public admin registration disabled.
- Internal notes admin-only.
- Payment rejection re-upload support.
- File upload hardening.
- Protected file download endpoint.
- Simplified admin/customer order status display.
- Admin contact customer panel.
- Improved reports and CSV export.

## Testing checklist
- Public home page loads.
- Login page looks clean and does not offer public admin registration.
- Client dashboard loads.
- Client services page shows PaperFlow cards.
- Client order builder still works.
- Admin dashboard loads.
- Admin order queue still works.
- Admin order details still shows action buttons.
- Mobile width still shows usable navigation.
- File download/upload still works after login.
- PHP API files pass syntax check.

## Notes
This is a root-ready overlay patch. It does not include `node_modules` or build output.
