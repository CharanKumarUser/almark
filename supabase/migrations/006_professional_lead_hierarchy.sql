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
