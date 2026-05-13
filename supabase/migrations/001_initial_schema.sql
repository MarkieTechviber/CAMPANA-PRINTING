-- Campanas Printing Services Supabase schema
-- Run this inside Supabase SQL Editor.

create extension if not exists pgcrypto;

create sequence if not exists public.order_code_seq start 1;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.generate_order_code()
returns text
language plpgsql
as $$
begin
  return 'CPS-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.order_code_seq')::text, 4, '0');
end;
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  contact_number text,
  role text not null default 'client' check (role in ('client', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  short_name text,
  description text,
  base_price numeric(10,2),
  price_label text,
  category text,
  accepted_file_types text[] not null default '{}',
  is_active boolean not null default true,
  display_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.service_options (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null references public.services(id) on delete cascade,
  option_key text not null,
  label text not null,
  option_type text not null default 'text' check (option_type in ('select', 'number', 'text', 'textarea', 'date', 'checkbox')),
  choices jsonb not null default '[]'::jsonb,
  default_value jsonb,
  is_required boolean not null default false,
  display_order int not null default 0,
  unique(service_id, option_key)
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text unique not null default public.generate_order_code(),
  client_id uuid not null references public.profiles(id) on delete cascade,
  service_id uuid references public.services(id) on delete set null,
  service_name_snapshot text not null,
  order_status text not null default 'order_placed' check (order_status in ('order_placed', 'in_work', 'needs_clarification', 'ready_for_pickup', 'completed', 'cancelled', 'rework_needed')),
  payment_method text not null default 'pay_in_store' check (payment_method in ('pay_online', 'pay_in_store')),
  payment_status text not null default 'pay_in_store' check (payment_status in ('unpaid', 'pay_in_store', 'pending_verification', 'paid', 'rejected')),
  quantity int not null default 1,
  customer_notes text,
  admin_summary text,
  pickup_target timestamptz,
  claim_code text,
  is_rush boolean not null default false,
  rush_level text not null default 'Normal' check (rush_level in ('Normal', 'Urgent', 'Same Day')),
  total_amount numeric(10,2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_options (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  options jsonb not null default '{}'::jsonb
);

create table if not exists public.order_files (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  uploaded_by uuid references public.profiles(id) on delete set null,
  bucket_name text not null default 'order-files',
  storage_path text not null,
  original_filename text not null,
  file_type text,
  file_size bigint,
  created_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  client_id uuid references public.profiles(id) on delete set null,
  amount numeric(10,2),
  payment_method text not null,
  reference_number text,
  proof_bucket text not null default 'payment-proofs',
  proof_path text,
  status text not null default 'pending_verification' check (status in ('pending_verification', 'paid', 'rejected')),
  admin_note text,
  verified_by uuid references public.profiles(id) on delete set null,
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.quotations (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  amount numeric(10,2) not null,
  notes text,
  sent_by uuid references public.profiles(id) on delete set null,
  approved_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.order_messages (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  sender_id uuid references public.profiles(id) on delete set null,
  sender_role text not null check (sender_role in ('client', 'admin')),
  message text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.internal_notes (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  admin_id uuid references public.profiles(id) on delete set null,
  note text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  changed_by uuid references public.profiles(id) on delete set null,
  old_status text,
  new_status text not null,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.inventory_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  unit text not null,
  stock int not null default 0,
  low_stock_alert int not null default 0,
  category text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  client_id uuid references public.profiles(id) on delete cascade,
  rating int check (rating between 1 and 5),
  order_correct boolean default true,
  ready_on_time boolean default true,
  comment text,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, contact_number, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1), 'Campanas User'),
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'contact_number', ''),
    case when new.raw_user_meta_data->>'role' = 'admin' then 'client' else 'client' end
  )
  on conflict (id) do update set
    email = excluded.email,
    full_name = coalesce(nullif(excluded.full_name, ''), profiles.full_name),
    contact_number = coalesce(nullif(excluded.contact_number, ''), profiles.contact_number),
    updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.log_order_status_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.order_status is distinct from new.order_status then
    insert into public.status_history (order_id, changed_by, old_status, new_status, note)
    values (new.id, auth.uid(), old.order_status, new.order_status, 'Status changed through app');
  end if;
  return new;
end;
$$;

drop trigger if exists orders_status_history on public.orders;
create trigger orders_status_history
after update of order_status on public.orders
for each row execute procedure public.log_order_status_change();

create trigger profiles_updated_at before update on public.profiles for each row execute procedure public.set_updated_at();
create trigger services_updated_at before update on public.services for each row execute procedure public.set_updated_at();
create trigger orders_updated_at before update on public.orders for each row execute procedure public.set_updated_at();
create trigger inventory_updated_at before update on public.inventory_items for each row execute procedure public.set_updated_at();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('order-files', 'order-files', false, 20971520, array[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'image/jpeg',
    'image/png'
  ]),
  ('payment-proofs', 'payment-proofs', false, 20971520, array[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'image/jpeg',
    'image/png'
  ]),
  ('generated-documents', 'generated-documents', false, 20971520, null)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
