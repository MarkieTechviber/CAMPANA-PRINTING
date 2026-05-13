-- Campanas Printing Services RLS policies

alter table public.profiles enable row level security;
alter table public.services enable row level security;
alter table public.service_options enable row level security;
alter table public.orders enable row level security;
alter table public.order_options enable row level security;
alter table public.order_files enable row level security;
alter table public.payments enable row level security;
alter table public.quotations enable row level security;
alter table public.order_messages enable row level security;
alter table public.internal_notes enable row level security;
alter table public.status_history enable row level security;
alter table public.inventory_items enable row level security;
alter table public.feedback enable row level security;

-- Profiles
drop policy if exists "profiles select own or admin" on public.profiles;
create policy "profiles select own or admin" on public.profiles for select
using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles insert own" on public.profiles;
create policy "profiles insert own" on public.profiles for insert
with check (id = auth.uid());

drop policy if exists "profiles update own basic or admin" on public.profiles;
create policy "profiles update own basic or admin" on public.profiles for update
using (id = auth.uid() or public.is_admin())
with check (id = auth.uid() or public.is_admin());

-- Services
drop policy if exists "services read active" on public.services;
create policy "services read active" on public.services for select
using (is_active = true or public.is_admin());

drop policy if exists "services admin all" on public.services;
create policy "services admin all" on public.services for all
using (public.is_admin()) with check (public.is_admin());

-- Service options
drop policy if exists "service options read" on public.service_options;
create policy "service options read" on public.service_options for select
using (true);

drop policy if exists "service options admin all" on public.service_options;
create policy "service options admin all" on public.service_options for all
using (public.is_admin()) with check (public.is_admin());

-- Orders
drop policy if exists "orders select owner or admin" on public.orders;
create policy "orders select owner or admin" on public.orders for select
using (client_id = auth.uid() or public.is_admin());

drop policy if exists "orders insert own" on public.orders;
create policy "orders insert own" on public.orders for insert
with check (client_id = auth.uid());

drop policy if exists "orders update owner active or admin" on public.orders;
create policy "orders update owner active or admin" on public.orders for update
using (public.is_admin() or (client_id = auth.uid() and order_status not in ('completed', 'cancelled')))
with check (public.is_admin() or (client_id = auth.uid() and order_status not in ('completed', 'cancelled')));

-- Order options
drop policy if exists "order options select owner or admin" on public.order_options;
create policy "order options select owner or admin" on public.order_options for select
using (exists (select 1 from public.orders o where o.id = order_id and (o.client_id = auth.uid() or public.is_admin())));

drop policy if exists "order options insert owner or admin" on public.order_options;
create policy "order options insert owner or admin" on public.order_options for insert
with check (exists (select 1 from public.orders o where o.id = order_id and (o.client_id = auth.uid() or public.is_admin())));

-- Order files
drop policy if exists "order files select owner or admin" on public.order_files;
create policy "order files select owner or admin" on public.order_files for select
using (exists (select 1 from public.orders o where o.id = order_id and (o.client_id = auth.uid() or public.is_admin())));

drop policy if exists "order files insert owner or admin" on public.order_files;
create policy "order files insert owner or admin" on public.order_files for insert
with check (exists (select 1 from public.orders o where o.id = order_id and (o.client_id = auth.uid() or public.is_admin())));

-- Payments
drop policy if exists "payments select owner or admin" on public.payments;
create policy "payments select owner or admin" on public.payments for select
using (exists (select 1 from public.orders o where o.id = order_id and (o.client_id = auth.uid() or public.is_admin())));

drop policy if exists "payments insert owner" on public.payments;
create policy "payments insert owner" on public.payments for insert
with check (exists (select 1 from public.orders o where o.id = order_id and o.client_id = auth.uid()));

drop policy if exists "payments update admin" on public.payments;
create policy "payments update admin" on public.payments for update
using (public.is_admin()) with check (public.is_admin());

-- Quotations
drop policy if exists "quotations select owner or admin" on public.quotations;
create policy "quotations select owner or admin" on public.quotations for select
using (exists (select 1 from public.orders o where o.id = order_id and (o.client_id = auth.uid() or public.is_admin())));

drop policy if exists "quotations admin insert update" on public.quotations;
create policy "quotations admin insert update" on public.quotations for all
using (public.is_admin()) with check (public.is_admin());

-- Messages
drop policy if exists "messages select participant" on public.order_messages;
create policy "messages select participant" on public.order_messages for select
using (exists (select 1 from public.orders o where o.id = order_id and (o.client_id = auth.uid() or public.is_admin())));

drop policy if exists "messages insert participant" on public.order_messages;
create policy "messages insert participant" on public.order_messages for insert
with check (exists (select 1 from public.orders o where o.id = order_id and (o.client_id = auth.uid() or public.is_admin())));

-- Internal notes
drop policy if exists "internal notes admin only" on public.internal_notes;
create policy "internal notes admin only" on public.internal_notes for all
using (public.is_admin()) with check (public.is_admin());

-- Status history
drop policy if exists "history select owner or admin" on public.status_history;
create policy "history select owner or admin" on public.status_history for select
using (exists (select 1 from public.orders o where o.id = order_id and (o.client_id = auth.uid() or public.is_admin())));

drop policy if exists "history insert participant" on public.status_history;
create policy "history insert participant" on public.status_history for insert
with check (exists (select 1 from public.orders o where o.id = order_id and (o.client_id = auth.uid() or public.is_admin())));

-- Inventory
drop policy if exists "inventory admin all" on public.inventory_items;
create policy "inventory admin all" on public.inventory_items for all
using (public.is_admin()) with check (public.is_admin());

-- Feedback
drop policy if exists "feedback select owner or admin" on public.feedback;
create policy "feedback select owner or admin" on public.feedback for select
using (client_id = auth.uid() or public.is_admin());

drop policy if exists "feedback insert own" on public.feedback;
create policy "feedback insert own" on public.feedback for insert
with check (client_id = auth.uid());

-- Private storage policies. Paths are generated as: orders/{auth.uid()}/{order_id}/file and payments/{auth.uid()}/{order_id}/file
drop policy if exists "order files select authorized" on storage.objects;
drop policy if exists "order files insert own folder" on storage.objects;
drop policy if exists "payment proofs select authorized" on storage.objects;
drop policy if exists "payment proofs insert own folder" on storage.objects;
drop policy if exists "generated docs admin" on storage.objects;
create policy "order files select authorized" on storage.objects for select
using (
  bucket_id = 'order-files' and (
    public.is_admin() or split_part(name, '/', 2) = auth.uid()::text
  )
);

create policy "order files insert own folder" on storage.objects for insert
with check (
  bucket_id = 'order-files' and split_part(name, '/', 2) = auth.uid()::text
);

create policy "payment proofs select authorized" on storage.objects for select
using (
  bucket_id = 'payment-proofs' and (
    public.is_admin() or split_part(name, '/', 2) = auth.uid()::text
  )
);

create policy "payment proofs insert own folder" on storage.objects for insert
with check (
  bucket_id = 'payment-proofs' and split_part(name, '/', 2) = auth.uid()::text
);

create policy "generated docs admin" on storage.objects for all
using (bucket_id = 'generated-documents' and public.is_admin())
with check (bucket_id = 'generated-documents' and public.is_admin());
