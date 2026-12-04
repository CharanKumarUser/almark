alter table if exists public.businesses
  add column if not exists owner_id uuid references auth.users (id) on delete set null;

alter table if exists public.businesses
  add column if not exists subcategory text;

alter table if exists public.businesses
  add column if not exists service_tags text[] default '{}'::text[];

create index if not exists businesses_owner_id_idx
  on public.businesses (owner_id);

create table if not exists public.category_metadata (
  slug text primary key,
  display_name text not null,
  category_type text not null default 'service',
  category_name text not null,
  subcategory_name text,
  icon_name text,
  seo_title_template text,
  seo_description_template text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.leads (
  id bigint generated always as identity primary key,
  business_id bigint references public.businesses(id) on delete cascade,
  name text,
  phone text,
  email text,
  city text,
  category text,
  message text,
  source text default 'website',
  lead_source text default 'website',
  lead_type text default 'enquiry',
  status text default 'NEW',
  created_at timestamptz default now()
);

alter table if exists public.leads
  add column if not exists city text;

alter table if exists public.leads
  add column if not exists category text;

alter table if exists public.leads
  add column if not exists lead_source text default 'website';

alter table if exists public.leads
  add column if not exists status text default 'NEW';

create index if not exists leads_business_id_idx
  on public.leads (business_id);

create index if not exists leads_status_idx
  on public.leads (status);

create index if not exists leads_city_idx
  on public.leads (city);

create index if not exists leads_category_idx
  on public.leads (category);
