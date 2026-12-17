-- Horevio · shema baze (Supabase / PostgreSQL)
-- Višekorisnička (multi-tenant): svaki objekt je jedna organizacija, a pristup štiti Row Level Security.
-- Pokretanje: Supabase → SQL Editor → zalijepi i pokreni (ili `supabase db push`).

create extension if not exists "pgcrypto";

-- ───────────────────────── Organizacije i članstva ─────────────────────────
create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  oib text,
  object_type text default 'Restoran',
  address text,
  outlet_code text default 'PM1',
  target_food_cost numeric(5,2) not null default 30,
  created_at timestamptz not null default now()
);

create table if not exists public.memberships (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'owner' check (role in ('owner','manager','staff')),
  created_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);
create index if not exists memberships_user_idx on public.memberships(user_id);

create or replace function public.is_member(org uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.memberships m where m.organization_id = org and m.user_id = auth.uid());
$$;

create or replace function public.is_owner(org uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.memberships m where m.organization_id = org and m.user_id = auth.uid() and m.role = 'owner');
$$;

-- Nova registracija automatski dobiva svoju organizaciju i ulogu vlasnika.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare org uuid;
begin
  insert into public.organizations(name)
  values (coalesce(nullif(new.raw_user_meta_data->>'business_name',''), 'Moj objekt'))
  returning id into org;
  insert into public.memberships(organization_id, user_id, role) values (org, new.id, 'owner');
  insert into public.subscriptions(organization_id, plan, status) values (org, 'free', 'active');
  return new;
end; $$;

-- ───────────────────────── Prodajna mjesta i dobavljači ─────────────────────────
create table if not exists public.outlets (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  code text not null check (code in ('restoran','bar','dorucak','banket')),
  label text not null,
  enabled boolean not null default true,
  unique (organization_id, code)
);

create table if not exists public.suppliers (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  vat_id text,
  email text,
  phone text,
  created_at timestamptz not null default now()
);

-- ───────────────────────── Namirnice, cijene, zalihe ─────────────────────────
create table if not exists public.ingredients (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  category text,
  unit text not null check (unit in ('kg','l','kom')),
  price numeric(12,4) not null default 0,       -- € bez PDV-a po jedinici
  prev_price numeric(12,4) not null default 0,
  supplier_id uuid references public.suppliers(id) on delete set null,
  allergens text[] not null default '{}',
  min_stock numeric(12,3) not null default 0,
  updated_at timestamptz not null default now()
);
create index if not exists ingredients_org_idx on public.ingredients(organization_id);

create table if not exists public.ingredient_prices (
  id bigserial primary key,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  ingredient_id uuid not null references public.ingredients(id) on delete cascade,
  price numeric(12,4) not null,
  valid_from date not null default current_date,
  source text check (source in ('rucno','xml','ocr','uvoz')),
  invoice_id uuid
);
create index if not exists ingredient_prices_ing_idx on public.ingredient_prices(ingredient_id, valid_from);

create table if not exists public.ingredient_stock (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  ingredient_id uuid not null references public.ingredients(id) on delete cascade,
  outlet_code text not null,
  qty numeric(12,3) not null default 0,
  updated_at timestamptz not null default now(),
  primary key (ingredient_id, outlet_code)
);

-- ───────────────────────── Normativi ─────────────────────────
create table if not exists public.recipes (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  outlet_code text not null default 'restoran',
  category text,
  price numeric(10,2) not null default 0,        -- prodajna cijena s PDV-om
  base_price numeric(10,2) not null default 0,   -- najniža cijena u 30 dana (cjenik)
  vat numeric(5,2) not null default 13,
  sales_30d integer not null default 0,
  method text,
  updated_at timestamptz not null default now()
);
create index if not exists recipes_org_idx on public.recipes(organization_id);

create table if not exists public.recipe_lines (
  id bigserial primary key,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  ingredient_id uuid not null references public.ingredients(id) on delete restrict,
  qty numeric(12,4) not null,            -- neto količina u jedinici namirnice
  yield_pct numeric(5,2) not null default 100 check (yield_pct > 0 and yield_pct <= 100)
);

-- ───────────────────────── Računi dobavljača ─────────────────────────
create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  supplier_id uuid references public.suppliers(id) on delete set null,
  supplier_name text,
  number text,
  issue_date date,
  source text not null check (source in ('xml','ocr','rucno')),
  total_net numeric(12,2),
  raw_xml text,
  created_at timestamptz not null default now()
);

create table if not exists public.invoice_lines (
  id bigserial primary key,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  ingredient_id uuid references public.ingredients(id) on delete set null,
  name text not null,
  quantity numeric(12,3) not null,
  unit text not null,
  unit_price numeric(12,4) not null,
  line_total numeric(12,2) not null
);

-- ───────────────────────── Otpad i inventura ─────────────────────────
create table if not exists public.waste_entries (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  entry_date date not null default current_date,
  ingredient_id uuid not null references public.ingredients(id) on delete cascade,
  outlet_code text,
  qty numeric(12,3) not null,
  reason text
);

create table if not exists public.inventory_counts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  outlet_code text not null,
  count_date date not null default current_date,
  variance_value numeric(12,2) not null default 0,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.inventory_count_lines (
  id bigserial primary key,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  count_id uuid not null references public.inventory_counts(id) on delete cascade,
  ingredient_id uuid not null references public.ingredients(id) on delete cascade,
  expected numeric(12,3) not null,
  counted numeric(12,3) not null,
  unit_price numeric(12,4) not null
);

-- ───────────────────────── Hotel: doručak i banketi ─────────────────────────
create table if not exists public.breakfast_plans (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade unique,
  guests integer not null default 0,
  budget_per_guest numeric(10,2) not null default 0
);

create table if not exists public.breakfast_items (
  id bigserial primary key,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  plan_id uuid not null references public.breakfast_plans(id) on delete cascade,
  ingredient_id uuid not null references public.ingredients(id) on delete cascade,
  qty_per_guest numeric(12,4) not null
);

create table if not exists public.banquets (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  event_date date,
  guests integer not null default 0,
  price_per_person numeric(10,2) not null default 0,   -- s PDV-om
  extra_cost_per_person numeric(10,2) not null default 0,
  vat numeric(5,2) not null default 13,
  note text
);

create table if not exists public.banquet_items (
  id bigserial primary key,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  banquet_id uuid not null references public.banquets(id) on delete cascade,
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  qty_per_guest numeric(8,3) not null default 1
);

-- ───────────────────────── HACCP ─────────────────────────
create table if not exists public.haccp_devices (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  min_temp numeric(5,1) not null,
  max_temp numeric(5,1) not null
);

create table if not exists public.haccp_temperature_logs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  device_id uuid not null references public.haccp_devices(id) on delete cascade,
  log_date date not null default current_date,
  log_time time not null default localtime,
  temp numeric(5,1) not null,
  note text,
  signed_by text,
  created_at timestamptz not null default now()
);
create index if not exists haccp_logs_org_date_idx on public.haccp_temperature_logs(organization_id, log_date);

create table if not exists public.haccp_delivery_checks (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  check_date date not null default current_date,
  supplier_name text not null,
  product text not null,
  temp numeric(5,1),
  max_temp numeric(5,1),
  packaging_ok boolean not null default true,
  accepted boolean not null,
  note text,
  signed_by text
);

-- ───────────────────────── Pretplate i sinkronizacija ─────────────────────────
create table if not exists public.subscriptions (
  organization_id uuid primary key references public.organizations(id) on delete cascade,
  plan text not null default 'free' check (plan in ('free','restoran','hotel')),
  billing_interval text default 'monthly' check (billing_interval in ('monthly','yearly')),
  status text not null default 'active',
  stripe_customer_id text,
  stripe_subscription_id text unique,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  updated_at timestamptz not null default now()
);

-- Cjelovita snimka radnog prostora iz aplikacije (lokalni način rada ↔ oblak).
create table if not exists public.workspace_snapshots (
  organization_id uuid primary key references public.organizations(id) on delete cascade,
  data jsonb not null,
  schema_version integer not null default 2,
  updated_by uuid references auth.users(id),
  updated_at timestamptz not null default now()
);

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ───────────────────────── Row Level Security ─────────────────────────
alter table public.organizations enable row level security;
alter table public.memberships enable row level security;
alter table public.subscriptions enable row level security;

drop policy if exists org_select on public.organizations;
create policy org_select on public.organizations for select using (public.is_member(id));
drop policy if exists org_update on public.organizations;
create policy org_update on public.organizations for update using (public.is_owner(id)) with check (public.is_owner(id));

drop policy if exists membership_select on public.memberships;
create policy membership_select on public.memberships for select using (user_id = auth.uid() or public.is_member(organization_id));
drop policy if exists membership_owner_write on public.memberships;
create policy membership_owner_write on public.memberships for all using (public.is_owner(organization_id)) with check (public.is_owner(organization_id));

-- Pretplatu čita član; piše je samo Stripe webhook (service role zaobilazi RLS).
drop policy if exists subscription_select on public.subscriptions;
create policy subscription_select on public.subscriptions for select using (public.is_member(organization_id));

do $$
declare t text;
begin
  foreach t in array array[
    'outlets','suppliers','ingredients','ingredient_prices','ingredient_stock','recipes','recipe_lines',
    'invoices','invoice_lines','waste_entries','inventory_counts','inventory_count_lines',
    'breakfast_plans','breakfast_items','banquets','banquet_items',
    'haccp_devices','haccp_temperature_logs','haccp_delivery_checks','workspace_snapshots'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists member_all on public.%I', t);
    execute format('create policy member_all on public.%I for all using (public.is_member(organization_id)) with check (public.is_member(organization_id))', t);
  end loop;
end $$;
