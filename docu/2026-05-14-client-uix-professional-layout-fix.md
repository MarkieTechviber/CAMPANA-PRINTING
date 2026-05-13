# CLIENT UIX PROFESSIONAL LAYOUT FIX

## Target
Improve the client portal screens so they look more professional, readable, and organized.

## Problems fixed
- Sidebar workflow text had no proper spacing and looked like `OrderWorkPickup`.
- Dashboard cards were too plain and repetitive.
- The “What happens next?” section was written like one line instead of a clear process.
- Service cards reused the same green color too much.
- File badges for PDF, DOCX, PPTX, JPG, and PNG looked the same.
- Order cards had boxed rows that looked too flat and hard to scan.
- Overall spacing and layout needed clearer visual hierarchy.

## Improvements
- Added professional sidebar styling and workflow separators.
- Added metric cards with icon blocks and different tones.
- Rebuilt the workflow section into four readable step cards.
- Added colored file chip classes:
  - PDF: red
  - DOCX / Word: blue
  - PPTX: orange
  - JPG: violet
  - PNG: teal
  - WEBP / physical files: neutral
- Improved service cards with better padding, spacing, shadow, and varied icon tones.
- Improved order cards with service lockup, cleaner badges, and separated information cells.
- Added responsive rules for tablet and mobile.

## Files touched
- `src/components/layout/AppLayout.tsx`
- `src/components/orders/OrderCard.tsx`
- `src/pages/client/ClientDashboardPage.tsx`
- `src/pages/client/ClientServicesPage.tsx`
- `src/styles.css`

## Sandbox check note
The CSS brace count was checked and balanced. A full `npm run build` in the sandbox was blocked by the existing project setup missing React/Node type packages (`@types/react`, `@types/react-dom`, `@types/node`) and pre-existing TypeScript errors in the older root `src/App.tsx`. The patch itself is UI/UX-focused and is meant for the current Vite dev workflow.
