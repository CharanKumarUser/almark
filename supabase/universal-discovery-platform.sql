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
      concat_ws(
        ' ',
        coalesce(name, ''),
        coalesce(category, ''),
        coalesce(subcategory, ''),
        coalesce(state, ''),
        coalesce(city, ''),
        coalesce(area, ''),
        coalesce(description, ''),
        coalesce(functional_area, ''),
        coalesce(specialization, ''),
        coalesce(industry, ''),
        coalesce(resume_title, '')
      )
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
