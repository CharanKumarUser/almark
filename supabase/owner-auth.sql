alter table public.businesses
  add column if not exists owner_id uuid references auth.users (id) on delete set null;

create index if not exists businesses_owner_id_idx
  on public.businesses (owner_id);

comment on column public.businesses.owner_id is
  'Supabase Auth user id for the Allmark owner dashboard.';
