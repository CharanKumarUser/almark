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
