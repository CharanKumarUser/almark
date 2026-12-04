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
