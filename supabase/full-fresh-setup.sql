-- ============================================================================
-- ALLMARK FRESH SUPABASE DATABASE SETUP
-- Paste this entire file into Supabase Dashboard -> SQL Editor -> New Query -> Run
-- ============================================================================

-- 1. Base businesses table
create table if not exists public.businesses (
  id bigint generated always as identity primary key,
  name text not null,
  slug text not null unique,
  owner_id uuid references auth.users (id) on delete set null,
  profile_type text not null default 'BUSINESS',
  category text not null,
  subcategory text,
  state text,
  city text not null,
  area text not null,
  address text not null,
  phone text not null,
  whatsapp text,
  email text,
  description text not null default '',
  rating numeric(3, 2) default 4.5,
  image_url text,
  opening_time text,
  closing_time text,
  skills text[] default '{}'::text[],
  specialization text,
  functional_area text,
  industry text,
  tags text[] default '{}'::text[],
  experience_years integer,
  verification_status text not null default 'UNVERIFIED',
  source_type text not null default 'MANUAL',
  imported_at timestamptz,
  resume_title text,
  contact_person text,
  status text not null default 'APPROVED',
  approved_at timestamptz,
  rejected_at timestamptz,
  rejection_reason text,
  is_featured boolean not null default false,
  plan_type text not null default 'FREE',
  created_at timestamptz not null default now()
);

-- 2. Base business_images table
create table if not exists public.business_images (
  id bigint generated always as identity primary key,
  business_id bigint not null references public.businesses(id) on delete cascade,
  image_url text not null,
  is_cover boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists business_images_business_id_idx
  on public.business_images (business_id);

-- 3. Public storage bucket for business images
insert into storage.buckets (id, name, public)
values ('business-images', 'business-images', true)
on conflict (id) do update set public = true;

-- Public read access for business-images bucket
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects' and policyname = 'Public read business-images'
  ) then
    create policy "Public read business-images"
      on storage.objects for select
      using (bucket_id = 'business-images');
  end if;
end $$;

-- ============================================================================
-- Included from: admin-approval.sql
-- ============================================================================
alter table public.businesses
  add column if not exists status text,
  add column if not exists approved_at timestamp with time zone null,
  add column if not exists rejected_at timestamp with time zone null,
  add column if not exists rejection_reason text null,
  add column if not exists is_featured boolean,
  add column if not exists plan_type text;

update public.businesses
set
  status = coalesce(status, 'APPROVED'),
  approved_at = case
    when coalesce(status, 'APPROVED') = 'APPROVED' then coalesce(approved_at, created_at)
    else approved_at
  end,
  rejected_at = case
    when coalesce(status, 'APPROVED') = 'APPROVED' then null
    else rejected_at
  end,
  rejection_reason = case
    when coalesce(status, 'APPROVED') = 'APPROVED' then null
    else rejection_reason
  end,
  is_featured = coalesce(is_featured, false),
  plan_type = coalesce(plan_type, 'FREE')
where status is null
   or plan_type is null
   or is_featured is null;

alter table public.businesses
  alter column status set default 'PENDING',
  alter column status set not null,
  alter column is_featured set default false,
  alter column is_featured set not null,
  alter column plan_type set default 'FREE',
  alter column plan_type set not null;

alter table public.businesses
  drop constraint if exists businesses_status_check;

alter table public.businesses
  add constraint businesses_status_check
  check (status in ('PENDING', 'APPROVED', 'REJECTED'));

alter table public.businesses
  drop constraint if exists businesses_plan_type_check;

alter table public.businesses
  add constraint businesses_plan_type_check
  check (plan_type in ('FREE', 'BASIC', 'PREMIUM'));

create index if not exists businesses_status_idx on public.businesses (status);
create index if not exists businesses_status_featured_idx on public.businesses (status, is_featured);


-- ============================================================================
-- Included from: admin-auth.sql
-- ============================================================================
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'ADMIN',
  is_active boolean not null default true,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);

alter table public.admin_users
  drop constraint if exists admin_users_role_check;

alter table public.admin_users
  add constraint admin_users_role_check
  check (role in ('OWNER', 'ADMIN', 'REVIEWER'));

create index if not exists admin_users_role_idx on public.admin_users (role);
create index if not exists admin_users_is_active_idx on public.admin_users (is_active);

alter table public.admin_users enable row level security;

comment on table public.admin_users is 'Maps Supabase Auth users to Allmark admin roles.';

-- Example: after creating your admin user in Supabase Auth, run this:
-- insert into public.admin_users (user_id, role)
-- select id, 'OWNER'
-- from auth.users
-- where email = 'admin@allmark.in'
-- on conflict (user_id) do update
-- set role = excluded.role,
--     is_active = true,
--     updated_at = now();


-- ============================================================================
-- Included from: admin-managed-users.sql
-- ============================================================================
create table if not exists public.managed_admin_users (
  id bigint generated by default as identity primary key,
  username text not null,
  email text,
  display_name text,
  password_hash text not null,
  role text not null default 'ADMIN',
  allowed_panels text[] not null default array['businesses', 'queue', 'leads']::text[],
  permissions text[] not null default '{}'::text[],
  avatar_url text,
  is_active boolean not null default true,
  last_login_at timestamptz,
  created_by bigint references public.managed_admin_users(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

alter table if exists public.managed_admin_users
  add column if not exists username text,
  add column if not exists email text,
  add column if not exists display_name text,
  add column if not exists password_hash text,
  add column if not exists role text default 'ADMIN',
  add column if not exists allowed_panels text[] not null default array['businesses', 'queue', 'leads']::text[],
  add column if not exists permissions text[] not null default '{}'::text[],
  add column if not exists avatar_url text,
  add column if not exists is_active boolean not null default true,
  add column if not exists last_login_at timestamptz,
  add column if not exists created_at timestamptz not null default timezone('utc', now()),
  add column if not exists updated_at timestamptz not null default timezone('utc', now());

do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'managed_admin_users'
      and column_name = 'created_by'
      and data_type <> 'bigint'
  ) then
    alter table public.managed_admin_users
      alter column created_by type bigint
      using nullif(regexp_replace(created_by::text, '\D', '', 'g'), '')::bigint;
  end if;
exception
  when undefined_column then
    null;
end $$;

alter table if exists public.managed_admin_users
  add column if not exists created_by bigint references public.managed_admin_users(id) on delete set null;

update public.managed_admin_users
set
  username = lower(trim(username)),
  email = case when email is null then null else lower(trim(email)) end,
  display_name = coalesce(nullif(trim(display_name), ''), lower(trim(username))),
  role = case
    when upper(trim(role)) = 'SUPER_ADMIN' then 'OWNER'
    else upper(trim(role))
  end,
  permissions = coalesce(permissions, '{}'::text[]),
  avatar_url = nullif(trim(avatar_url), ''),
  is_active = coalesce(is_active, true),
  created_at = coalesce(created_at, timezone('utc', now())),
  updated_at = coalesce(updated_at, timezone('utc', now()))
where true;

alter table if exists public.managed_admin_users
  drop column if exists password;

do $$
begin
  if exists (
    select 1
    from pg_constraint
    where conrelid = 'public.managed_admin_users'::regclass
      and conname = 'managed_admin_users_role_check'
  ) then
    alter table public.managed_admin_users
      drop constraint managed_admin_users_role_check;
  end if;

  alter table public.managed_admin_users
    add constraint managed_admin_users_role_check
    check (role in ('OWNER', 'ADMIN', 'REVIEWER'));
exception
  when duplicate_object then
    null;
end $$;

create or replace function public.set_managed_admin_users_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists managed_admin_users_set_updated_at on public.managed_admin_users;

create trigger managed_admin_users_set_updated_at
before update on public.managed_admin_users
for each row
execute function public.set_managed_admin_users_updated_at();

create unique index if not exists managed_admin_users_username_lower_uidx
  on public.managed_admin_users (lower(username));

create unique index if not exists managed_admin_users_email_lower_uidx
  on public.managed_admin_users (lower(email))
  where email is not null;

create index if not exists managed_admin_users_is_active_idx
  on public.managed_admin_users (is_active);

create index if not exists managed_admin_users_role_idx
  on public.managed_admin_users (role);

create index if not exists managed_admin_users_last_login_idx
  on public.managed_admin_users (last_login_at desc nulls last);

create index if not exists managed_admin_users_created_by_idx
  on public.managed_admin_users (created_by);

create index if not exists managed_admin_users_allowed_panels_gin_idx
  on public.managed_admin_users
  using gin (allowed_panels);

create index if not exists managed_admin_users_permissions_gin_idx
  on public.managed_admin_users
  using gin (permissions);


-- ============================================================================
-- Included from: owner-auth.sql
-- ============================================================================
alter table public.businesses
  add column if not exists owner_id uuid references auth.users (id) on delete set null;

create index if not exists businesses_owner_id_idx
  on public.businesses (owner_id);

comment on column public.businesses.owner_id is
  'Supabase Auth user id for the Allmark owner dashboard.';


-- ============================================================================
-- Included from: leads-foundation.sql
-- ============================================================================
alter table public.businesses
add column if not exists subcategory text;

create table if not exists public.leads (
  id bigint generated always as identity primary key,
  business_id bigint references public.businesses(id) on delete cascade,
  name text,
  phone text,
  email text,
  message text,
  source text default 'website',
  lead_type text default 'enquiry',
  created_at timestamptz default now()
);


-- ============================================================================
-- Included from: discovery-platform.sql
-- ============================================================================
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


-- ============================================================================
-- Included from: universal-discovery-platform.sql
-- ============================================================================
alter table if exists public.businesses
  add column if not exists owner_id uuid references auth.users (id) on delete set null,
  add column if not exists profile_type text not null default 'BUSINESS',
  add column if not exists subcategory text,
  add column if not exists state text,
  add column if not exists whatsapp text,
  add column if not exists email text,
  add column if not exists skills text[] not null default '{}',
  add column if not exists specialization text,
  add column if not exists functional_area text,
  add column if not exists industry text,
  add column if not exists tags text[] not null default '{}',
  add column if not exists experience_years integer,
  add column if not exists verification_status text not null default 'UNVERIFIED',
  add column if not exists source_type text not null default 'MANUAL',
  add column if not exists imported_at timestamptz,
  add column if not exists resume_title text,
  add column if not exists contact_person text;

alter table if exists public.businesses
  alter column profile_type set default 'BUSINESS',
  alter column verification_status set default 'UNVERIFIED',
  alter column source_type set default 'MANUAL';

create index if not exists businesses_owner_id_idx
  on public.businesses (owner_id);

create index if not exists businesses_profile_type_idx
  on public.businesses (profile_type);

create index if not exists businesses_category_subcategory_idx
  on public.businesses (category, subcategory);

create index if not exists businesses_location_idx
  on public.businesses (state, city, area);

create index if not exists businesses_imported_at_idx
  on public.businesses (imported_at desc);

create index if not exists businesses_source_type_idx
  on public.businesses (source_type);

create index if not exists businesses_verification_status_idx
  on public.businesses (verification_status);

create index if not exists businesses_slug_idx
  on public.businesses (slug);

create index if not exists businesses_phone_city_idx
  on public.businesses (phone, city);

create index if not exists businesses_email_city_idx
  on public.businesses (email, city);

create index if not exists businesses_skills_gin_idx
  on public.businesses using gin (skills);

create index if not exists businesses_tags_gin_idx
  on public.businesses using gin (tags);

create index if not exists businesses_search_tsv_idx
  on public.businesses
  using gin (
    to_tsvector(
      'simple',
      coalesce(name, '') || ' ' ||
      coalesce(category, '') || ' ' ||
      coalesce(subcategory, '') || ' ' ||
      coalesce(state, '') || ' ' ||
      coalesce(city, '') || ' ' ||
      coalesce(area, '') || ' ' ||
      coalesce(description, '') || ' ' ||
      coalesce(functional_area, '') || ' ' ||
      coalesce(specialization, '') || ' ' ||
      coalesce(industry, '') || ' ' ||
      coalesce(resume_title, '')
    )
  );

alter table if exists public.leads
  add column if not exists state text;

create index if not exists leads_status_idx
  on public.leads (status);

create index if not exists leads_location_idx
  on public.leads (state, city);

create index if not exists leads_category_idx
  on public.leads (category);


-- ============================================================================
-- Included from: migrations\001_admin_platform.sql
-- ============================================================================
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


-- ============================================================================
-- Included from: migrations\002_businesses_discovery_columns.sql
-- ============================================================================
-- Run this in Supabase SQL Editor if imports fail with missing column errors.
-- Safe to run multiple times (uses IF NOT EXISTS).

alter table if exists public.businesses
  add column if not exists owner_id uuid references auth.users (id) on delete set null,
  add column if not exists profile_type text not null default 'BUSINESS',
  add column if not exists subcategory text,
  add column if not exists state text,
  add column if not exists whatsapp text,
  add column if not exists email text,
  add column if not exists skills text[] not null default '{}',
  add column if not exists specialization text,
  add column if not exists functional_area text,
  add column if not exists industry text,
  add column if not exists tags text[] not null default '{}',
  add column if not exists experience_years integer,
  add column if not exists verification_status text not null default 'UNVERIFIED',
  add column if not exists source_type text not null default 'MANUAL',
  add column if not exists imported_at timestamptz,
  add column if not exists resume_title text,
  add column if not exists contact_person text;

-- Refresh PostgREST schema cache after adding columns
notify pgrst, 'reload schema';


-- ============================================================================
-- Included from: migrations\003_crm_employee_hierarchy.sql
-- ============================================================================
-- CRM Employee Hierarchy & RBAC
-- SUPER_ADMIN -> NSM -> RSM -> ASM -> RM

create table if not exists public.crm_employees (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  password_hash text not null,
  phone text,
  employee_id text not null unique,
  role text not null check (role in ('SUPER_ADMIN', 'NSM', 'RSM', 'ASM', 'RM')),
  reporting_to uuid references public.crm_employees (id) on delete set null,
  status text not null default 'ACTIVE' check (status in ('ACTIVE', 'INACTIVE')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists crm_employees_role_idx
  on public.crm_employees (role);

create index if not exists crm_employees_reporting_to_idx
  on public.crm_employees (reporting_to);

create table if not exists public.crm_leads (
  id bigserial primary key,
  lead_name text not null,
  assigned_to uuid not null references public.crm_employees (id) on delete restrict,
  status text not null default 'NEW',
  source text,
  created_at timestamptz not null default now()
);

create index if not exists crm_leads_assigned_to_idx
  on public.crm_leads (assigned_to);

create index if not exists crm_leads_created_at_idx
  on public.crm_leads (created_at desc);

-- Bootstrap super admin from env-friendly defaults if empty
do $$
declare
  has_super_admin boolean;
begin
  select exists(select 1 from public.crm_employees where role = 'SUPER_ADMIN') into has_super_admin;
  if not has_super_admin then
    insert into public.crm_employees (
      name, email, password_hash, phone, employee_id, role, status
    ) values (
      'Super Admin',
      'superadmin@allmark.local',
      '$2b$12$OmPy0nospnILekVbj.UEV.g8/nbOi3lowVDICKYaOe3vmrwVnsCuy', -- admin123
      null,
      'EMP-SUPER-001',
      'SUPER_ADMIN',
      'ACTIVE'
    );
  end if;
end $$;

notify pgrst, 'reload schema';


-- ============================================================================
-- Included from: migrations\004_lead_assignment.sql
-- ============================================================================
alter table if exists public.leads
  add column if not exists state text,
  add column if not exists city text,
  add column if not exists area text,
  add column if not exists category text,
  add column if not exists lead_source text default 'website',
  add column if not exists status text default 'NEW',
  add column if not exists assigned_to uuid references public.crm_employees (id) on delete set null,
  add column if not exists assigned_at timestamptz;

create index if not exists leads_assigned_to_idx
  on public.leads (assigned_to);

create index if not exists leads_status_idx
  on public.leads (status);

create index if not exists leads_location_idx
  on public.leads (state, city, area);

create index if not exists leads_category_idx
  on public.leads (category);

notify pgrst, 'reload schema';


-- ============================================================================
-- Included from: migrations\005_production_search_indexes.sql
-- ============================================================================
create index if not exists businesses_status_created_at_idx
  on public.businesses (status, created_at desc);

create index if not exists businesses_status_rating_idx
  on public.businesses (status, rating desc);

create index if not exists businesses_status_category_idx
  on public.businesses (status, lower(category));

create index if not exists businesses_status_state_city_idx
  on public.businesses (status, lower(state), lower(city));

create index if not exists businesses_status_profile_type_idx
  on public.businesses (status, profile_type);

create index if not exists businesses_phone_city_idx
  on public.businesses (phone, lower(city));

create index if not exists businesses_email_city_idx
  on public.businesses (email, lower(city));

create index if not exists businesses_name_city_idx
  on public.businesses (lower(name), lower(city));

create extension if not exists pg_trgm;

create index if not exists businesses_name_trgm_idx
  on public.businesses using gin (name gin_trgm_ops);

create index if not exists businesses_category_trgm_idx
  on public.businesses using gin (category gin_trgm_ops);

create index if not exists businesses_city_trgm_idx
  on public.businesses using gin (city gin_trgm_ops);

create index if not exists businesses_area_trgm_idx
  on public.businesses using gin (area gin_trgm_ops);


-- ============================================================================
-- Included from: migrations\006_professional_lead_hierarchy.sql
-- ============================================================================
-- Professional CRM hierarchy, assignment, transfers, analytics indexes, and seed leads.

alter table if exists public.managed_admin_users
  add column if not exists reports_to_id uuid references public.managed_admin_users(id) on delete set null,
  add column if not exists state_scope text,
  add column if not exists city_scope text,
  add column if not exists team_code text,
  add column if not exists employee_code text,
  add column if not exists designation text;

alter table if exists public.crm_employees
  add column if not exists reports_to_id uuid references public.crm_employees(id) on delete set null,
  add column if not exists state_scope text,
  add column if not exists city_scope text,
  add column if not exists team_code text,
  add column if not exists designation text;

update public.crm_employees
set
  reports_to_id = coalesce(reports_to_id, reporting_to),
  designation = coalesce(nullif(designation, ''), role)
where true;

do $$
begin
  if exists (
    select 1
    from information_schema.tables
    where table_schema = 'public'
      and table_name = 'crm_employees'
  ) then
    alter table public.crm_employees
      drop constraint if exists crm_employees_role_check;

    alter table public.crm_employees
      add constraint crm_employees_role_check
      check (role in ('SUPER_ADMIN', 'NSM', 'RSM', 'ASM', 'RM'));
  end if;
end $$;

alter table if exists public.leads
  add column if not exists assigned_to_user_id uuid references public.crm_employees(id) on delete set null,
  add column if not exists assigned_by_user_id uuid references public.crm_employees(id) on delete set null,
  add column if not exists assigned_at timestamptz,
  add column if not exists current_owner_role text,
  add column if not exists status text not null default 'NEW',
  add column if not exists remarks text,
  add column if not exists follow_up_date date,
  add column if not exists last_updated_by uuid references public.crm_employees(id) on delete set null;

update public.leads
set
  assigned_to_user_id = coalesce(assigned_to_user_id, assigned_to),
  status = case
    when upper(coalesce(status, 'NEW')) in (
      'NEW', 'ASSIGNED', 'CONTACTED', 'FOLLOW_UP', 'INTERESTED',
      'NOT_INTERESTED', 'CALL_BACK', 'CONVERTED', 'CLOSED', 'SPAM'
    ) then upper(status)
    else 'NEW'
  end
where true;

do $$
begin
  if exists (
    select 1
    from information_schema.tables
    where table_schema = 'public'
      and table_name = 'leads'
  ) then
    alter table public.leads
      drop constraint if exists leads_status_check;

    alter table public.leads
      add constraint leads_status_check
      check (status in (
        'NEW', 'ASSIGNED', 'CONTACTED', 'FOLLOW_UP', 'INTERESTED',
        'NOT_INTERESTED', 'CALL_BACK', 'CONVERTED', 'CLOSED', 'SPAM'
      ));
  end if;
end $$;

create table if not exists public.transfer_history (
  id bigserial primary key,
  lead_id bigint not null references public.leads(id) on delete cascade,
  old_owner uuid references public.crm_employees(id) on delete set null,
  new_owner uuid not null references public.crm_employees(id) on delete restrict,
  transfer_reason text,
  transferred_by uuid not null references public.crm_employees(id) on delete restrict,
  transferred_at timestamptz not null default now()
);

create index if not exists managed_admin_users_reports_to_id_idx
  on public.managed_admin_users (reports_to_id);

create index if not exists managed_admin_users_employee_code_idx
  on public.managed_admin_users (employee_code);

create index if not exists crm_employees_reports_to_id_idx
  on public.crm_employees (reports_to_id);

create index if not exists crm_employees_state_city_scope_idx
  on public.crm_employees (state_scope, city_scope);

create index if not exists crm_employees_team_code_idx
  on public.crm_employees (team_code);

create index if not exists leads_assigned_to_user_id_idx
  on public.leads (assigned_to_user_id);

create index if not exists leads_assigned_by_user_id_idx
  on public.leads (assigned_by_user_id);

create index if not exists leads_follow_up_date_idx
  on public.leads (follow_up_date);

create index if not exists leads_status_owner_idx
  on public.leads (status, assigned_to_user_id);

create index if not exists transfer_history_lead_id_idx
  on public.transfer_history (lead_id);

create index if not exists transfer_history_transferred_by_idx
  on public.transfer_history (transferred_by);

alter table if exists public.leads enable row level security;
alter table if exists public.transfer_history enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'leads'
      and policyname = 'service_role_manage_leads'
  ) then
    create policy service_role_manage_leads
      on public.leads
      for all
      to service_role
      using (true)
      with check (true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'transfer_history'
      and policyname = 'service_role_manage_transfer_history'
  ) then
    create policy service_role_manage_transfer_history
      on public.transfer_history
      for all
      to service_role
      using (true)
      with check (true);
  end if;
end $$;

do $$
declare
  sample_business_id bigint;
begin
  select id into sample_business_id
  from public.businesses
  order by id
  limit 1;

  if sample_business_id is not null and not exists (
    select 1
    from public.leads
    where lead_source = 'dummy_crm_seed'
  ) then
    insert into public.leads (
      business_id, name, phone, email, state, city, area, category,
      message, source, lead_source, lead_type, status, remarks, follow_up_date
    )
    values
      (sample_business_id, 'Arjun Mehta', '9000000001', 'arjun.demo@allmark.local', 'Telangana', 'Hyderabad', 'Banjara Hills', 'Food & Restaurants', 'Interested in premium listing and callback.', 'crm-seed', 'dummy_crm_seed', 'request_callback', 'NEW', 'Fresh enquiry for assignment testing.', current_date),
      (sample_business_id, 'Priya Nair', '9000000002', 'priya.demo@allmark.local', 'Karnataka', 'Bangalore', 'Indiranagar', 'Beauty, Fitness & Sports', 'Asked for package details.', 'crm-seed', 'dummy_crm_seed', 'get_quote', 'FOLLOW_UP', 'Call after lunch.', current_date + 1),
      (sample_business_id, 'Rahul Verma', '9000000003', 'rahul.demo@allmark.local', 'Delhi', 'Delhi', 'Connaught Place', 'Home Services', 'Needs vendor onboarding information.', 'crm-seed', 'dummy_crm_seed', 'enquiry', 'CONTACTED', 'Shared basic plan details.', current_date + 2),
      (sample_business_id, 'Sneha Rao', '9000000004', 'sneha.demo@allmark.local', 'Maharashtra', 'Mumbai', 'Andheri', 'Health & Medical', 'Requested demo for clinic listing.', 'crm-seed', 'dummy_crm_seed', 'request_callback', 'INTERESTED', 'High intent lead.', current_date + 3),
      (sample_business_id, 'Vikram Singh', '9000000005', 'vikram.demo@allmark.local', 'Tamil Nadu', 'Chennai', 'T Nagar', 'Education', 'Wants institute promotion.', 'crm-seed', 'dummy_crm_seed', 'whatsapp_lead', 'CALL_BACK', 'Callback requested tomorrow.', current_date + 1),
      (sample_business_id, 'Aisha Khan', '9000000006', 'aisha.demo@allmark.local', 'West Bengal', 'Kolkata', 'Salt Lake', 'B2B Services', 'Comparing business listing options.', 'crm-seed', 'dummy_crm_seed', 'get_quote', 'NEW', 'Seed lead for RM testing.', current_date + 4);
  end if;
end $$;

notify pgrst, 'reload schema';


