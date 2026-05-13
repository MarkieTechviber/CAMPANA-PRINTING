CAMPANAS ADMIN UIX PROFESSIONAL PATCH

This patch upgrades the admin workspace so it matches the cleaner client-side design direction.

INSTALL:
1. Back up your project first.
2. Extract this ZIP into the project root.
3. Allow overwrite.
4. Stop the dev server.
5. Run:
   npm run dev
6. Hard refresh the browser:
   Ctrl + Shift + R

FILES UPDATED:
- src/components/common/PageHeader.tsx
- src/components/layout/AdminLayout.tsx
- src/components/orders/OrderCard.tsx
- src/pages/admin/AdminDashboardPage.tsx
- src/pages/admin/AdminOrderQueuePage.tsx
- src/pages/admin/AdminPaymentsPage.tsx
- src/pages/admin/AdminPickupPage.tsx
- src/pages/admin/AdminCustomersPage.tsx
- src/pages/admin/AdminServicesPage.tsx
- src/pages/admin/AdminInventoryPage.tsx
- src/pages/admin/AdminReportsPage.tsx
- src/pages/admin/AdminSettingsPage.tsx
- src/styles.css

TESTED:
- Vite production transform/build was tested with: npx vite build
- The full npm run build still fails because the existing project lacks TypeScript type packages and has old strict TypeScript issues outside this patch. That is an existing setup problem, not caused by this UI patch.
