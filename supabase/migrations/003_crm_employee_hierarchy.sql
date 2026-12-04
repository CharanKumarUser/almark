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
