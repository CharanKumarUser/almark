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
