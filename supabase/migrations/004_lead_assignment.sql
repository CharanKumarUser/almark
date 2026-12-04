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
