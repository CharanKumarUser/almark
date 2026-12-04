-- Allmark admin platform: categories, locations, import history, search indexes
-- Apply after universal-discovery-platform.sql

-- Managed categories with aliases for classification and search
create table if not exists public.platform_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  profile_type text,
  parent_id uuid references public.platform_categories (id) on delete set null,
  aliases text[] not null default '{}',
  is_active boolean not null default true,
  listing_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.platform_subcategories (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.platform_categories (id) on delete cascade,
  name text not null,
  slug text not null,
  aliases text[] not null default '{}',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (category_id, slug)
);

-- Location alias normalization (AP -> Andhra Pradesh, BLR -> Bengaluru, etc.)
create table if not exists public.location_aliases (
  id uuid primary key default gen_random_uuid(),
  alias text not null,
  canonical_name text not null,
  kind text not null check (kind in ('city', 'state', 'area')),
  state_name text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (alias, kind)
);

create index if not exists location_aliases_alias_idx
  on public.location_aliases (lower(alias));

create index if not exists location_aliases_kind_idx
  on public.location_aliases (kind);

-- Bulk import batch tracking
create table if not exists public.import_batches (
  id uuid primary key default gen_random_uuid(),
  file_name text not null,
  file_type text not null check (file_type in ('csv', 'xlsx')),
  sheet_name text,
  detected_category text,
  detected_subcategory text,
  detected_profile_type text,
  detected_city text,
  detected_state text,
  status text not null default 'preview'
    check (status in ('preview', 'committed', 'failed', 'partial')),
  total_rows integer not null default 0,
  ready_rows integer not null default 0,
  duplicate_rows integer not null default 0,
  error_rows integer not null default 0,
  inserted_rows integer not null default 0,
  failed_rows integer not null default 0,
  created_by text,
  committed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.import_batch_rows (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references public.import_batches (id) on delete cascade,
  row_number integer not null,
  status text not null check (status in ('ready', 'duplicate', 'error', 'inserted', 'failed')),
  reason text,
  source_payload jsonb,
  normalized_payload jsonb,
  created_at timestamptz not null default now()
);

create index if not exists import_batches_created_at_idx
  on public.import_batches (created_at desc);

create index if not exists import_batches_status_idx
  on public.import_batches (status);

create index if not exists import_batch_rows_batch_id_idx
  on public.import_batch_rows (batch_id);

create index if not exists platform_categories_slug_idx
  on public.platform_categories (slug);

create index if not exists platform_categories_aliases_gin_idx
  on public.platform_categories using gin (aliases);

-- Additional listing indexes for 100k+ scale
create index if not exists businesses_status_created_at_idx
  on public.businesses (status, created_at desc nulls last);

create index if not exists businesses_category_city_idx
  on public.businesses (category, city);

create index if not exists businesses_name_trgm_idx
  on public.businesses (name);

-- Seed common location aliases
insert into public.location_aliases (alias, canonical_name, kind, state_name)
values
  ('ap', 'Andhra Pradesh', 'state', null),
  ('andhra pradesh', 'Andhra Pradesh', 'state', null),
  ('ts', 'Telangana', 'state', null),
  ('telangana', 'Telangana', 'state', null),
  ('ka', 'Karnataka', 'state', null),
  ('karnataka', 'Karnataka', 'state', null),
  ('hyd', 'Hyderabad', 'city', 'Telangana'),
  ('hyderabad', 'Hyderabad', 'city', 'Telangana'),
  ('blr', 'Bengaluru', 'city', 'Karnataka'),
  ('bng', 'Bengaluru', 'city', 'Karnataka'),
  ('bangalore', 'Bengaluru', 'city', 'Karnataka'),
  ('bengaluru', 'Bengaluru', 'city', 'Karnataka'),
  ('bombay', 'Mumbai', 'city', 'Maharashtra'),
  ('mumbai', 'Mumbai', 'city', 'Maharashtra'),
  ('belgaum', 'Belagavi', 'city', 'Karnataka'),
  ('belagavi', 'Belagavi', 'city', 'Karnataka')
on conflict (alias, kind) do nothing;

-- Seed core import categories
insert into public.platform_categories (name, slug, description, profile_type, aliases)
values
  ('Consultants', 'consultants', 'Professional consultants and advisory services', 'CONSULTANT', array['consultant', 'consulting', 'advisory']),
  ('Engineers', 'engineers', 'Engineering professionals and technical experts', 'ENGINEER', array['engineer', 'engineering']),
  ('Freelancers', 'freelancers', 'Independent freelancers and project-based professionals', 'FREELANCER', array['freelancer', 'freelance', 'independent']),
  ('Media Planning', 'media-planning', 'Media planning, advertising, and brand strategy', null, array['media', 'media planning', 'advertising'])
on conflict (slug) do nothing;
