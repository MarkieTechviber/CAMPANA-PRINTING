# Supabase Setup Guide

## Required Supabase features
- Auth enabled
- Postgres database
- Storage enabled
- Row Level Security enabled through the migration files

## Storage buckets
The migration creates:

- `order-files` — private customer printing files
- `payment-proofs` — private payment proof files
- `generated-documents` — optional future receipts/claim slips

The app uploads files with paths like:

```text
orders/{user_id}/{order_id}/{timestamp}-{filename}
payments/{user_id}/{order_id}/{timestamp}-{filename}
```

## File limit
The frontend enforces a 20MB limit using `VITE_MAX_UPLOAD_MB=20`.
The SQL bucket setup also sets `file_size_limit` to 20MB.

Allowed upload types:
- PDF
- DOCX
- PPTX
- JPG/JPEG
- PNG

## Security rule
Never use the service role key in React. Only use the anon key.
