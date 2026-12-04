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
