import { compare as bcryptCompare, hash as bcryptHash } from "bcryptjs";
import { getSupabaseServiceRoleClient } from "./supabase";
import {
  CRM_ROLES,
  canAssignReporter,
  getDescendantEmployeeIds,
  isAncestorInHierarchy,
  normalizeCrmRole,
  type CrmEmployee,
  type CrmEmployeeStatus,
  type CrmRole,
} from "./crm-rbac";

const PASSWORD_ROUNDS = 12;
const SELECT_COLUMNS =
  "id, name, email, phone, employee_id, role, reporting_to, state_scope, city_scope, team_code, designation, status, created_at, updated_at";
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

interface CrmEmployeeRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  employee_id: string;
  role: string;
  reporting_to: string | null;
  state_scope?: string | null;
  city_scope?: string | null;
  team_code?: string | null;
  designation?: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface CrmAccess {
  employee: CrmEmployee;
}

export interface CreateCrmEmployeeInput {
  name: string;
  email: string;
  phone?: string | null;
  employeeId: string;
  role: string;
  reportingTo?: string | null;
  stateScope?: string | null;
  cityScope?: string | null;
  teamCode?: string | null;
  designation?: string | null;
  password: string;
  status?: CrmEmployeeStatus;
}

function mapRow(row: CrmEmployeeRow): CrmEmployee {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    employeeId: row.employee_id,
    role: normalizeCrmRole(row.role) ?? "RM",
    reportingTo: row.reporting_to,
    stateScope: row.state_scope ?? null,
    cityScope: row.city_scope ?? null,
    teamCode: row.team_code ?? null,
    designation: row.designation ?? null,
    status: row.status === "INACTIVE" ? "INACTIVE" : "ACTIVE",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function normalizeStatus(value: unknown): CrmEmployeeStatus {
  return String(value ?? "").trim().toUpperCase() === "INACTIVE" ? "INACTIVE" : "ACTIVE";
}

function normalizeText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

async function fetchById(id: string) {
  if (!UUID_PATTERN.test(id.trim())) {
    return null;
  }

  const supabase = getSupabaseServiceRoleClient();
  const { data, error } = await supabase
    .from("crm_employees")
    .select(SELECT_COLUMNS)
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapRow(data as CrmEmployeeRow) : null;
}

export async function getCrmEmployeeById(id: string) {
  return fetchById(id);
}

export async function authenticateCrmEmployee(identifier: string, password: string) {
  const login = normalizeText(identifier).toLowerCase();
  if (!login || !password) return null;

  const supabase = getSupabaseServiceRoleClient();
  const { data, error } = await supabase
    .from("crm_employees")
    .select(`${SELECT_COLUMNS}, password_hash`)
    .or(`email.eq.${login},employee_id.eq.${login}`)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;

  const row = data as CrmEmployeeRow & { password_hash: string | null };
  if (!row.password_hash || normalizeStatus(row.status) !== "ACTIVE") return null;
  const valid = await bcryptCompare(password, row.password_hash);
  if (!valid) return null;

  return { employee: mapRow(row) } satisfies CrmAccess;
}

export async function fetchCrmAccessById(employeeId: string) {
  const employee = await fetchById(employeeId);
  if (!employee || employee.status !== "ACTIVE") return null;
  return { employee } satisfies CrmAccess;
}

export async function listCrmEmployees() {
  const supabase = getSupabaseServiceRoleClient();
  const { data, error } = await supabase.from("crm_employees").select(SELECT_COLUMNS).order("name");
  if (error) throw new Error(error.message);
  return ((data ?? []) as CrmEmployeeRow[]).map(mapRow);
}

async function ensureReporterRole(reportingTo: string | null | undefined, role: CrmRole) {
  if (!reportingTo) {
    if (role !== "SUPER_ADMIN") {
      throw new Error("Reporting manager is required for non-super-admin roles.");
    }
    return;
  }

  const manager = await fetchById(reportingTo);
  if (!manager) throw new Error("Reporting manager not found.");
  if (!canAssignReporter(manager.role, role)) {
    throw new Error("Reporting manager role must be above employee role.");
  }
}

export async function createCrmEmployee(input: CreateCrmEmployeeInput) {
  const role = normalizeCrmRole(input.role);
  if (!role) throw new Error("Invalid employee role.");
  if (normalizeText(input.password).length < 8) throw new Error("Password must be at least 8 characters.");
  await ensureReporterRole(input.reportingTo, role);

  const payload = {
    name: normalizeText(input.name),
    email: normalizeText(input.email).toLowerCase(),
    phone: normalizeText(input.phone) || null,
    employee_id: normalizeText(input.employeeId).toLowerCase(),
    role,
    reporting_to: input.reportingTo ?? null,
    state_scope: normalizeText(input.stateScope) || null,
    city_scope: normalizeText(input.cityScope) || null,
    team_code: normalizeText(input.teamCode) || null,
    designation: normalizeText(input.designation) || role,
    password_hash: await bcryptHash(input.password, PASSWORD_ROUNDS),
    status: input.status ?? "ACTIVE",
  };

  if (!payload.name || !payload.email || !payload.employee_id) {
    throw new Error("Name, email and employee ID are required.");
  }

  const supabase = getSupabaseServiceRoleClient();
  const { data, error } = await supabase
    .from("crm_employees")
    .insert(payload)
    .select(SELECT_COLUMNS)
    .single();
  if (error) throw new Error(error.message);
  return mapRow(data as CrmEmployeeRow);
}

export async function updateCrmEmployee(
  id: string,
  input: Partial<CreateCrmEmployeeInput> & { resetPassword?: string; isDelete?: boolean },
) {
  const existing = await fetchById(id);
  if (!existing) throw new Error("Employee not found.");

  const nextRole = input.role ? normalizeCrmRole(input.role) : existing.role;
  if (!nextRole) throw new Error("Invalid employee role.");
  const nextReportingTo = input.reportingTo === undefined ? existing.reportingTo : input.reportingTo;
  if (nextReportingTo === id) {
    throw new Error("An employee cannot report to themselves.");
  }
  if (nextReportingTo) {
    const employees = await listCrmEmployees();
    if (isAncestorInHierarchy(employees, id, nextReportingTo)) {
      throw new Error("Reporting manager cannot be inside the employee's own team.");
    }
  }
  await ensureReporterRole(nextReportingTo, nextRole);

  const updates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (input.name !== undefined) updates.name = normalizeText(input.name);
  if (input.email !== undefined) updates.email = normalizeText(input.email).toLowerCase();
  if (input.phone !== undefined) updates.phone = normalizeText(input.phone) || null;
  if (input.employeeId !== undefined) updates.employee_id = normalizeText(input.employeeId).toLowerCase();
  if (input.role !== undefined) updates.role = nextRole;
  if (input.reportingTo !== undefined) updates.reporting_to = input.reportingTo;
  if (input.stateScope !== undefined) updates.state_scope = normalizeText(input.stateScope) || null;
  if (input.cityScope !== undefined) updates.city_scope = normalizeText(input.cityScope) || null;
  if (input.teamCode !== undefined) updates.team_code = normalizeText(input.teamCode) || null;
  if (input.designation !== undefined) updates.designation = normalizeText(input.designation) || null;
  if (input.status !== undefined) updates.status = normalizeStatus(input.status);
  if (input.resetPassword !== undefined && normalizeText(input.resetPassword).length > 0) {
    if (normalizeText(input.resetPassword).length < 8) {
      throw new Error("Password must be at least 8 characters.");
    }
    updates.password_hash = await bcryptHash(input.resetPassword, PASSWORD_ROUNDS);
  }

  const supabase = getSupabaseServiceRoleClient();
  const { data, error } = await supabase
    .from("crm_employees")
    .update(updates)
    .eq("id", id)
    .select(SELECT_COLUMNS)
    .single();
  if (error) throw new Error(error.message);
  return mapRow(data as CrmEmployeeRow);
}

export async function deleteCrmEmployee(id: string) {
  const employee = await fetchById(id);
  if (!employee) throw new Error("Employee not found.");

  const supabase = getSupabaseServiceRoleClient();
  const { count: reportCount, error: reportError } = await supabase
    .from("crm_employees")
    .select("id", { count: "exact", head: true })
    .eq("reporting_to", id);
  if (reportError) throw new Error(reportError.message);
  if ((reportCount ?? 0) > 0) {
    throw new Error("Move this employee's direct reports before deleting the account.");
  }

  if (employee.role === "SUPER_ADMIN") {
    const { count: superAdminCount, error: superAdminError } = await supabase
      .from("crm_employees")
      .select("id", { count: "exact", head: true })
      .eq("role", "SUPER_ADMIN")
      .eq("status", "ACTIVE");
    if (superAdminError) throw new Error(superAdminError.message);
    if ((superAdminCount ?? 0) <= 1) {
      throw new Error("At least one active super admin is required.");
    }
  }

  const { error } = await supabase.from("crm_employees").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function getLeadScopeEmployeeIds(access: { employeeId: string; role: CrmRole }) {
  const allEmployees = await listCrmEmployees();
  if (access.role === "SUPER_ADMIN") {
    return allEmployees.map((employee) => employee.id);
  }
  const descendants = getDescendantEmployeeIds(allEmployees, access.employeeId);
  return [access.employeeId, ...descendants];
}

export function getSidebarItemsForRole(role: CrmRole) {
  if (role === "SUPER_ADMIN") {
    return ["dashboard", "leads", "employee-portal", "hierarchy", "reports", "settings"] as const;
  }
  return ["dashboard", "my-leads", "reports", "profile"] as const;
}

export function getAssignableRolesForSuperAdmin() {
  return [...CRM_ROLES];
}

export async function createFirstCrmSuperAdmin() {
  const supabase = getSupabaseServiceRoleClient();
  const { count, error: countError } = await supabase
    .from("crm_employees")
    .select("id", { count: "exact", head: true });
  if (countError) throw new Error(countError.message);
  if ((count ?? 0) > 0) {
    throw new Error("CRM employees already exist. First setup is locked.");
  }

  const { data, error } = await supabase
    .from("crm_employees")
    .insert({
      name: "Super Admin",
      email: "admin@gmail.com",
      password_hash: await bcryptHash("admin123", PASSWORD_ROUNDS),
      phone: null,
      employee_id: "admin",
      role: "SUPER_ADMIN",
      status: "ACTIVE",
    })
    .select(SELECT_COLUMNS)
    .single();
  if (error) throw new Error(error.message);
  return mapRow(data as CrmEmployeeRow);
}
