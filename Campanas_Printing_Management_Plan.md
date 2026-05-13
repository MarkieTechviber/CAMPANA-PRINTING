# Campanas Printing Commission Management Portal

## Overview

**Project type:** Printing shop commission and order management portal  
**Main idea:** A single web app where clients can request printing services online and staff can manage orders from review to release.

### Core purpose

The system centralizes:

- Customer requests
- File uploads
- Quotations
- Payments
- Production progress
- Pickup and release
- Messaging
- Reports
- Inventory tracking

Instead of paper notes, scattered chats, and manual spreadsheets, every customer request becomes a trackable order.

### Ideal order flow

`Client Request -> Staff Review -> Quotation -> Client Approval -> Payment -> Production -> Quality Check -> Ready for Pickup -> Released / Completed`

## 1. Project Goals

The portal should:

- Make ordering printing services simple for clients
- Give staff one clear dashboard for order management
- Track each order stage clearly
- Reduce confusion around pricing, files, and pickup
- Support both online and in-store payment workflows
- Provide a realistic foundation for future expansion

## 2. Account Types

The system has two main roles:

- `client`
- `admin`

### Client account

Clients can:

- Browse services
- Submit printing requests
- Upload files
- Review quotations
- Approve or cancel orders
- Pay online or in store
- Track order status
- Receive claim codes
- Pick up completed orders
- Leave feedback

### Admin account

Staff can:

- Review orders
- Check files
- Send quotations
- Verify payments
- Update statuses
- Manage messages
- Release completed orders
- View reports
- Track inventory as a secondary feature

## 3. Product Structure

The system is best treated as:

- Client side = ordering portal
- Admin side = management dashboard

The focus is not just order placement. The focus is order tracking and handling.

## 4. Client Experience

### Client flow

1. Open the website
2. Register or log in
3. View services
4. Choose a service
5. Customize the order
6. Upload a file or choose to bring it to the shop
7. Review the order summary
8. Submit the request
9. Wait for staff review
10. Receive quotation
11. Approve, cancel, or ask a question
12. Choose a payment method
13. Track the order
14. Receive pickup notice
15. Present claim code
16. Claim the order
17. Give feedback

### Client experience goals

- Simple
- Guided
- Modern
- Step-by-step
- Clear status updates

## 5. Client Services

Show these 8 core services:

1. Document Printing
2. Photocopying
3. Scanning
4. Lamination
5. Binding
6. Layout / Digital Formatting
7. Business Prints
8. Custom / Rush Order

## 6. Common Client Options

Every service should support:

- Service description
- Starting price or price range
- Quantity
- Deadline or preferred pickup date
- Rush option
- File upload
- Special instructions
- Payment option
- Order summary before submission

## 7. Service Details

### 7.1 Document Printing

Use this for school documents, modules, research papers, forms, resumes, and general printing.

Options:

- Black & white or colored
- A4, short, long, or custom size
- One-sided or back-to-back
- Number of copies
- Page range
- Normal, photo paper, or special paper
- Staple, clip, or none
- File upload
- Deadline or pickup time
- Rush order
- Special instructions

### 7.2 Photocopying

Use this for copying physical or digital documents.

Options:

- Black & white or colored
- A4, short, or long
- Number of copies
- Bring original or upload file
- One-sided or back-to-back
- Special request such as ID copy, enlarge, or reduce
- Deadline or pickup time
- Rush order

### 7.3 Scanning

Use this for turning physical documents into digital files.

Options:

- PDF, JPG, or PNG output
- Black & white or colored scan
- Standard or high quality
- Estimated page count
- Delivery by download, email, USB, or pickup
- Document brought to store
- Deadline or completion time

### 7.4 Lamination

Use this for protecting IDs, certificates, photos, and documents.

Options:

- ID, A4, short, long, or custom size
- Quantity
- Item type
- Standard cut or with border
- Bring item or print first then laminate
- Add printing before lamination
- Special instructions
- Pickup date

### 7.5 Binding

Use this for research papers, reports, modules, and portfolios.

Options:

- Spiral, ring, soft bind, or hard bind
- A4, short, or long
- Number of sets
- Clear cover, colored cover, or no cover
- Print + bind or bind only
- Estimated page count
- File upload
- Pickup date

### 7.6 Layout / Digital Formatting

Use this for resumes, certificates, invitations, posters, and simple design assistance.

Options:

- Resume, certificate, invitation, poster, or document format
- Formal, modern, simple, or colorful style
- A4, letter, poster size, or custom size
- Text input or file upload
- Optional reference image
- Basic or extra revision
- Deadline or target completion time
- Special instructions

**Important:** final price should be given after staff review.

### 7.7 Business Prints

Use this for flyers, brochures, posters, tarpaulins, business cards, and promotional materials.

Options:

- Flyer, brochure, poster, tarpaulin, or business card
- A4, A5, or custom size
- Full color or black & white
- Quantity
- Standard, glossy, or thick paper
- Existing design or layout help needed
- File upload
- Cutting, lamination, or none
- Pickup date

### 7.8 Custom / Rush Order

Use this for mixed services, urgent jobs, and special requests.

Options:

- Custom printing, urgent printing, or mixed service
- Describe request
- Optional file upload
- Target deadline
- Normal, urgent, or same-day rush
- Contact preference
- Optional budget range

**Important:** custom orders require staff review before final price.

## 8. Order Summary

Before submission, show a full summary such as:

- Service
- File name
- Print settings
- Quantity
- Deadline
- Payment method
- Special instructions
- Estimated price status

This helps prevent missing details and wrong orders.

## 9. File Reminders

Before submission, remind clients to:

- Make sure the file is complete
- Make sure the file is readable
- Make sure the pages are correct
- Use a clear file name
- Upload accepted file types only
- Avoid blurry or incomplete files

Accepted files:

- PDF
- DOCX
- PPTX
- JPG
- PNG

## 10. Client Order Status

The client should see a visible timeline, not only plain text.

### Recommended statuses

- Pending Review
- Needs Customer Action
- Waiting for Approval
- Waiting for Payment
- Payment Pending Verification
- In Production
- Quality Check
- Ready for Pickup
- Completed / Released
- Cancelled
- Needs Revision / Rework

### Example timeline

`Order submitted -> Staff reviewing -> Quotation sent -> Waiting for approval -> Waiting for payment -> In production -> Quality check -> Ready for pickup -> Completed`

## 11. Payment Flow

### Payment options

- Pay online
- Pay in store
- Partial payment for larger orders, if enabled

### Online payment support

- GCash
- Bank transfer
- E-wallet

### Online payment proof

Clients provide:

- Payment method
- Reference number
- Proof of payment image

Status becomes:

- `Payment Pending Verification`

Admin can then approve or reject the proof.

## 12. Pickup Code

When an order is ready, the client receives a claim code.

Example:

```text
Your order is ready for pickup.
Claim Code: CPS-2026-0041
Please present this code at the counter.
```

## 13. Client Support

Messages should be connected to the order, not random chat.

Clients can contact staff when:

- The file is unclear
- The price needs clarification
- The deadline changes
- Special instructions are needed
- Payment needs confirmation
- The client wants to cancel
- A correction is requested

Recommended actions:

- Ask Staff
- Send Message
- Request Change
- Cancel Order

## 14. Order History

Clients should be able to view:

- Past orders
- Receipts
- Previously uploaded files
- Reorder option
- Status history
- Payment history

Useful feature:

- Reorder same document

## 15. Feedback

After completion, clients can leave feedback:

- Star rating from 1 to 5
- Was the order correct?
- Was it ready on time?
- Comment box

## 16. Client Pages

Recommended pages:

1. Home
2. Services
3. Customize Order
4. Upload File
5. Order Summary
6. My Orders
7. Order Details
8. Payment
9. Profile
10. Order History
11. Support

## 17. Admin Experience

The admin side should feel like a work queue, not a cluttered control panel.

Admin should quickly see:

- Orders needing review
- Orders waiting for client action
- Payments needing verification
- Orders in production
- Orders ready for pickup
- Orders due today

## 18. Admin Principle

The admin system should be:

- One dashboard
- One order queue
- One order details page
- Clear status buttons

## 19. Admin Goals

Admin should be able to:

- See new orders
- Review order details
- Check uploaded files
- Request corrections
- Send quotations
- Confirm payments
- Reject invalid payment proofs
- Start production
- Move orders to quality check
- Mark orders ready for pickup
- Release orders
- View customers
- Manage service pricing
- View payment records
- View simple reports
- Manage inventory as a secondary feature

## 20. Admin Dashboard

Recommended dashboard cards:

- New Orders
- Needs Review
- Waiting for Client
- In Production
- Ready for Pickup
- Completed Today
- Payments to Verify
- Rush Orders
- Due Today

### Today’s tasks

Example:

- 5 new orders to review
- 2 payments need verification
- 3 orders due today
- 4 orders ready for pickup
- 1 order needs customer reply

## 21. Order Queue

The most important admin page is the order queue.

Each order card or row should show:

- Order ID
- Client name
- Service type
- Deadline
- Status
- Payment status
- Priority label
- Action button

Example:

```text
Order ID: CPS-2026-0041
Client: Juan Dela Cruz
Service: Document Printing
Deadline: Today, 3:00 PM
Status: Pending Review
Payment: Unpaid
Action: Review Order
```

### Queue tabs

- All
- New
- Waiting for Client
- Waiting for Payment
- Payment Verification
- In Production
- Quality Check
- Ready for Pickup
- Completed
- Cancelled

## 22. Order Details

When an admin opens an order, they should see one clean details page with:

- Client details
- Service details
- Uploaded files
- Custom order info
- Price breakdown
- Payment status
- Status history
- Internal notes
- Staff actions

### Important admin actions

- Review order
- Request correction
- Send quotation
- Confirm approval
- Verify payment
- Start production
- Mark quality check
- Mark ready for pickup
- Release order

## 23. Ready for Pickup

This screen should be simple and counter-friendly.

It should show:

- Orders ready to claim
- Claim code
- Client name
- Service type
- Pickup date
- Release button

## 24. Quick Actions

Useful shortcuts:

- New order -> Review
- Waiting for client -> Send reminder
- Payment pending -> Verify payment
- In production -> Move to quality check
- Quality check -> Mark ready
- Ready for pickup -> Release order

## 25. Quote Templates

The system should support reusable pricing templates.

Examples:

- Black & white printing: PHP 2 per page
- Colored printing: PHP 5 per page
- Lamination ID size: PHP 20
- Spiral binding: PHP 50
- Rush fee: +PHP 30

Admin can still adjust the final quotation.

## 26. File Preview

Admin should be able to preview uploaded files before approving.

File info should show:

- File name
- File type
- File size
- Upload date
- Preview button
- Download button

If there is an issue, admin can request:

- Clearer file
- Correct format
- Missing page
- Customer action

## 27. Customer Action Alerts

The system should alert admin when an order is blocked by the client.

Examples:

- Client has not approved quotation
- Client has not paid
- Client needs to reupload file
- Client has not replied
- Client has not confirmed pickup

## 28. Internal Notes

Admin notes should be private.

Example:

`Customer requested rush but the file is low quality. Wait for confirmation before printing.`

## 29. Priority Labels

Possible labels:

- Rush
- Due Today
- Payment Needed
- File Issue
- Ready
- Waiting Client
- Overdue

## 30. Admin Pages

Recommended admin pages:

1. Dashboard
2. Order Queue
3. Order Details
4. Ready for Pickup
5. Customers
6. Messages
7. Payments
8. Services
9. Inventory
10. Reports
11. Settings

### Main focus pages

- Dashboard
- Order Queue
- Order Details
- Ready for Pickup

### Secondary pages

- Services
- Inventory
- Payments
- Reports
- Settings

## 31. Order Status State Machine

The order should not jump randomly between stages.

### Allowed flow

```text
Pending Review
-> Needs Customer Action
-> Pending Review
-> Waiting for Approval
-> Waiting for Payment
-> Payment Pending Verification
-> In Production
-> Quality Check
-> Ready for Pickup
-> Completed / Released
```

### Other valid paths

- Pending Review -> Cancelled
- Waiting for Approval -> Cancelled
- Waiting for Payment -> Cancelled
- Quality Check -> In Production
- Payment Pending Verification -> Needs Customer Action

### Invalid jumps to block

- Pending Review -> Completed
- Waiting for Approval -> Ready for Pickup
- Cancelled -> In Production

## 32. Pricing Logic

Pricing should be flexible because printing jobs vary.

Possible pricing factors:

- Service type
- Number of pages
- Number of copies
- Paper size
- Colored or black & white
- One-sided or back-to-back
- Material
- Lamination size
- Binding type
- Design complexity
- Rush fee
- Finishing options

Client sees:

- Estimated price
- Or `Waiting for staff review`

Admin controls:

- Final quotation

## 33. Inventory

Inventory should exist but remain secondary.

Track materials such as:

- Bond paper
- Photo paper
- Ink
- Toner
- Lamination film
- Binding rings
- Covers
- Tarpaulin material
- Specialty paper

Inventory features:

- Add stock
- Deduct stock
- Low stock warning
- Inventory logs
- Material usage per order

## 34. Reports

Keep reports simple at first.

Recommended reports:

- Daily sales
- Weekly sales
- Monthly sales
- Completed orders count
- Pending orders count
- Popular services
- Payment summary
- Rush order count
- Low stock report

## 35. UI / UX Direction

### Overall look

- Premium but simple
- Warm white background
- Soft shadows
- Rounded cards
- Mobile-friendly
- Clean service cards
- Clear progress timeline
- Simple admin dashboard
- Not harsh on the eyes

### Client UI feeling

- Friendly
- Guided
- Clean
- Trustworthy
- Easy to order

### Admin UI feeling

- Fast
- Practical
- Order-focused
- Manageable
- Not overwhelming

## 36. Recommended Stack

### Frontend

- React
- Vite
- TypeScript
- Tailwind CSS or a modern utility-based styling approach

### Backend

- PHP API

### Database

- MySQL or MariaDB

### Local environment

- XAMPP
- Apache

### Authentication

- Role-based login for client and admin

### File handling

- Upload files to backend storage
- Save file metadata in the database

## 37. Frontend Logic

Frontend should handle:

- Login and registration
- Role-based navigation
- Service browsing
- Step-by-step order builder
- File upload UI
- Order summary
- Order tracking timeline
- Payment proof upload
- Admin dashboard cards
- Order queue tabs
- Order details page
- Status action buttons
- Message panel
- Ready for pickup screen

## 38. Backend Logic

Backend should handle:

- Authentication
- Role checking
- Services API
- Order creation
- File upload processing
- Quotation creation
- Order status updates
- Payment proof verification
- Message saving
- Claim code generation
- Customer history
- Reports
- Inventory updates

## 39. Database Tables

Recommended tables:

1. `users`
2. `services`
3. `service_options`
4. `orders`
5. `order_items`
6. `uploaded_files`
7. `quotations`
8. `payments`
9. `messages`
10. `inventory_items`
11. `inventory_logs`
12. `feedback`
13. `status_history`

### Basic `users` fields

- id
- full_name
- email
- password_hash
- contact_number
- role
- created_at

### Basic `orders` fields

- id
- order_code
- client_id
- service_id
- status
- payment_status
- deadline
- rush_level
- special_instructions
- claim_code
- created_at
- updated_at

## 40. Feature-Based File Structure

### Frontend

```text
src/
  app/
    App.tsx
    routes.tsx
  components/
    common/
    layout/
    forms/
    status/
  features/
    auth/
    client-dashboard/
    services/
    order-builder/
    client-orders/
    admin-dashboard/
    admin-orders/
    pricing/
    payments/
    messages/
    inventory/
    reports/
  pages/
    client/
    admin/
    public/
  hooks/
  api/
  types/
  utils/
  styles/
```

### Backend

```text
api/
  auth/
  users/
  services/
  orders/
  quotations/
  payments/
  messages/
  uploads/
  inventory/
  reports/
  config/
  middleware/
```

## 41. Data Structures

Use:

- Objects for users, orders, services, payments, and files
- Arrays for services, order lists, file lists, messages, and history
- Maps for status labels, options, pricing rules, and permissions
- Enums for roles, statuses, payment states, rush levels, and file types
- Queues for admin order processing
- State machines for order flow control

## 42. Core Logic

Important logic to include:

- Role-based access control
- Order status state machine
- Pricing calculation
- Priority sorting
- File validation
- Claim code generation
- Payment verification flow
- Timeline tracking
- Inventory deduction
- Search and filtering

## 43. Example Scenarios

### Document printing

Client uploads a file, staff quotes, client approves, staff prints, client picks up.

### Blurry file

Staff requests a clearer file and the order becomes `Needs Customer Action`.

### No quotation approval

Order stays `Waiting for Approval` until the client responds.

### Wrong payment proof

Staff rejects proof and requests corrected payment evidence.

### Pay in store

Client selects in-store payment and the order can continue based on shop policy.

### Rush order

Rush orders receive priority and may include a rush fee.

### Ready but unclaimed

Order stays `Ready for Pickup` until the client presents the claim code.

### Rework needed

Staff moves the order back to production if quality check fails.

## 44. Single App Decision

Build the system as one web app with multiple pages and role-based views.

### Client view

- Home
- Services
- My Orders
- Order Details
- Payment
- Profile
- Support

### Admin view

- Dashboard
- Order Queue
- Order Details
- Payments
- Ready for Pickup
- Services
- Inventory
- Reports
- Settings

## 45. MVP Build Order

### Phase 1: Authentication

- Register
- Login
- Role-based redirect

### Phase 2: Services

- Show the 8 services
- Service details
- Basic options

### Phase 3: Client Order Builder

- Choose service
- Customize order
- Upload file
- Review summary
- Submit order

### Phase 4: Admin Order Queue

- Show submitted orders
- Open order details
- Review files

### Phase 5: Quotation

- Staff sends price
- Client approves or cancels

### Phase 6: Payment

- Pay in store option
- Online proof upload
- Staff verification

### Phase 7: Status Flow

- Pending Review
- Waiting Approval
- Waiting Payment
- In Production
- Quality Check
- Ready for Pickup
- Completed

### Phase 8: Pickup and Release

- Claim code
- Ready for pickup list
- Release order

### Phase 9: Messages

- Order-based client and staff messaging

### Phase 10: History and Feedback

- Order history
- Feedback rating

### Phase 11: Inventory and Reports

- Add after the main workflow is stable

## 46. Final Summary

The Campanas Printing Commission Management Portal should be a single web application with separate client and admin experiences.

The client side should support:

- Browsing services
- Customizing orders
- Uploading files
- Reviewing summaries
- Approving quotations
- Paying online or in store
- Tracking status
- Receiving pickup codes
- Leaving feedback

The admin side should support:

- Reviewing orders
- Checking files
- Sending quotations
- Verifying payments
- Processing production
- Doing quality checks
- Marking orders ready
- Releasing completed orders
- Viewing simple reports

### Main rule

Do not make it only an order form.  
Make it a complete order tracking experience.

### Best MVP

`Authentication -> Services -> Client Order Builder -> File Upload -> Admin Queue -> Quotation -> Payment -> Status Tracking -> Ready for Pickup -> Release Order`

