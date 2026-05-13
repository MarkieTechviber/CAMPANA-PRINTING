# Supabase Testing Checklist

## Setup
- [ ] Supabase migrations run successfully
- [ ] `.env.local` contains project URL and anon key
- [ ] `npm install` completes
- [ ] `npm run build` completes
- [ ] `npm run dev` opens the app

## Auth
- [ ] Client can register
- [ ] Client can login
- [ ] Public registration creates only client profile
- [ ] Admin can login after role is manually changed in `profiles`
- [ ] Logout works

## Client
- [ ] Services load from Supabase
- [ ] Client can create order
- [ ] Client can upload PDF under 20MB
- [ ] Client can upload DOCX under 20MB
- [ ] Client can upload PNG/JPG under 20MB
- [ ] Over-limit upload is blocked
- [ ] Unsupported file type is blocked
- [ ] Client can see own orders
- [ ] Client cannot see other users' orders
- [ ] Client can message staff
- [ ] Client can upload payment proof
- [ ] Client can reupload proof after rejection

## Admin
- [ ] Admin sees all orders
- [ ] Admin can start work
- [ ] Admin can request clarification
- [ ] Admin can mark ready for pickup
- [ ] Admin can complete/release order
- [ ] Admin can approve payment
- [ ] Admin can reject payment
- [ ] Admin can mark pay-in-store as paid
- [ ] Admin can view customers
- [ ] Admin can view inventory
- [ ] Admin can view reports

## Security
- [ ] Client cannot view internal notes
- [ ] Client cannot view another client's order files
- [ ] Storage buckets are private
- [ ] Signed file links open only for authorized users
