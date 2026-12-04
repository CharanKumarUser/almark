import { compare as bcryptCompare, hash as bcryptHash } from "bcryptjs";
import type { AdminAccess, AdminRole } from "./admin-auth";
import {
  getDefaultPanelsForAdminRole,
  normalizeAdminPanels,
  type AdminPanel,
} from "./admin-panels";
import { getSupabaseServiceRoleClient } from "./supabase";

const MANAGED_ADMIN_SELECT_COLUMNS = [
  "id",
  "username",
  "display_name",
  "email",
  "password_hash",
  "role",
  "allowed_panels",
  "permissions",
  "avatar_url",
  "is_active",
  "last_login_at",
  "created_by",
  "created_at",
  "updated_at",
].join(", ");

const MANAGED_ADMIN_PASSWORD_ROUNDS = 12;
const MANAGED_ADMIN_ASSIGNABLE_ROLES = ["ADMIN", "REVIEWER"] as const;
const MANAGED_ADMIN_ROLES = ["OWNER", "ADMIN", "REVIEWER"] as const;

export type ManagedAdminRole = (typeof MANAGED_ADMIN_ROLES)[number];
export type ManagedAdminAssignableRole = (typeof MANAGED_ADMIN_ASSIGNABLE_ROLES)[number];

export interface ManagedAdminRow {
  id: string | number | null;
  username: string | null;
  display_name: string | null;
  email: string | null;
  password_hash: string | null;
  role: string | null;
  allowed_panels: string[] | null;
  permissions: string[] | null;
  avatar_url: string | null;
  is_active: boolean | null;
  last_login_at: string | null;
  created_by: string | number | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface ManagedAdminAccount {
  id: string;
  username: string;
  displayName: string;
  email: string | null;
  role: ManagedAdminRole;
  allowedPanels: AdminPanel[];
  permissions: string[];
  avatarUrl: string | null;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string | null;
}

export interface CreateManagedAdminInput {
  currentAdmin: AdminAccess;
  username: string;
  password: string;
  displayName?: string;
  email?: string;
  role: string;
  allowedPanels: AdminPanel[];
  permissions?: string[];
  avatarUrl?: string | null;
}

export interface UpdateManagedAdminInput {
  currentAdmin: AdminAccess;
  id: string;
  username?: string;
  password?: string;
  displayName?: string;
  email?: string | null;
  role?: string;
  allowedPanels?: AdminPanel[];
  permissions?: string[];
  avatarUrl?: string | null;
  isActive?: boolean;
}

function normalizeManagedAdminRole(value: string | null | undefined): ManagedAdminRole | null {
  switch (value?.trim().toUpperCase()) {
    case "SUPER_ADMIN":
    case "OWNER":
      return "OWNER";
    case "ADMIN":
      return "ADMIN";
    case "REVIEWER":
      return "REVIEWER";
    default:
      return null;
  }
}

function normalizeManagedAdminEmail(value: string | null | undefined) {
  const normalizedValue = value?.trim().toLowerCase() ?? "";
  return normalizedValue.length > 0 ? normalizedValue : null;
}

function normalizeManagedAdminDisplayName(value: string | null | undefined, fallback: string) {
  return value?.trim() || fallback;
}

function normalizePermissionCode(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-");
}

function getDefaultPermissionsForRole(role: ManagedAdminRole): string[] {
  if (role === "OWNER") {
    return [
      "admins:manage",
      "businesses:manage",
      "imports:manage",
      "leads:manage",
      "queue:manage",
    ];
  }

  if (role === "ADMIN") {
    return ["businesses:manage", "imports:manage", "leads:manage", "queue:manage"];
  }

  return ["businesses:review", "leads:view", "queue:review"];
}

function normalizeManagedAdminPermissions(
  value: unknown,
  fallback: readonly string[] = [],
) {
  const normalized = Array.isArray(value)
    ? value
        .map((permission) =>
          typeof permission === "string" ? normalizePermissionCode(permission) : "",
        )
        .filter((permission): permission is string => permission.length > 0)
    : [];

  if (normalized.length > 0) {
    return [...new Set(normalized)];
  }

  return [...new Set(fallback)];
}

function normalizeManagedAdminIdValue(value: unknown) {
  if (typeof value === "string") {
    const normalizedValue = value.trim();
    return normalizedValue.length > 0 ? normalizedValue : null;
  }

  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value);
  }

  return null;
}

function normalizeManagedAdminCreatedBy(value: unknown) {
  return normalizeManagedAdminIdValue(value);
}

function isManagedAdminManagerRole(role: AdminRole) {
  return role === "OWNER" || role === "ADMIN";
}

function canAssignManagedAdminRole(currentRole: AdminRole, nextRole: ManagedAdminRole) {
  if (nextRole === "OWNER") {
    return currentRole === "OWNER";
  }

  return isManagedAdminManagerRole(currentRole);
}

function buildManagedAdminAccess(account: ManagedAdminAccount): AdminAccess {
  return {
    userId: `managed:${account.id}`,
    email: account.email ?? account.username,
    role: account.role,
    authType: "MANAGED",
    allowedPanels: account.allowedPanels,
    permissions: account.permissions,
    username: account.username,
    displayName: account.displayName,
    avatarUrl: account.avatarUrl,
    managedAdminId: account.id,
  };
}

export function normalizeManagedAdminUsername(value: string) {
  return value.trim().toLowerCase();
}

function normalizeManagedAdminIdentifier(value: string) {
  return value.trim().toLowerCase();
}

export function isValidManagedAdminUsername(value: string) {
  return /^[a-z0-9._-]{3,40}$/.test(normalizeManagedAdminUsername(value));
}

async function hashManagedAdminPassword(password: string) {
  return bcryptHash(password, MANAGED_ADMIN_PASSWORD_ROUNDS);
}

async function verifyManagedAdminPassword(password: string, passwordHash: string) {
  return bcryptCompare(password, passwordHash);
}

function mapManagedAdminRow(row: ManagedAdminRow | null | undefined): ManagedAdminAccount | null {
  const id = normalizeManagedAdminIdValue(row?.id);
  const role = normalizeManagedAdminRole(row?.role);
  const username = normalizeManagedAdminUsername(row?.username ?? "");

  if (!id || !role || username.length === 0) {
    return null;
  }

  return {
    id,
    username,
    displayName: normalizeManagedAdminDisplayName(row?.display_name, username),
    email: normalizeManagedAdminEmail(row?.email),
    role,
    allowedPanels: normalizeAdminPanels(row?.allowed_panels, getDefaultPanelsForAdminRole(role)),
    permissions: normalizeManagedAdminPermissions(
      row?.permissions,
      getDefaultPermissionsForRole(role),
    ),
    avatarUrl: row?.avatar_url?.trim() || null,
    isActive: Boolean(row?.is_active),
    lastLoginAt: row?.last_login_at ?? null,
    createdAt: row?.created_at ?? undefined,
    updatedAt: row?.updated_at ?? undefined,
    createdBy: normalizeManagedAdminCreatedBy(row?.created_by),
  } satisfies ManagedAdminAccount;
}

async function fetchManagedAdminRowById(id: string) {
  const supabase = getSupabaseServiceRoleClient();
  const { data, error } = await supabase
    .from("managed_admin_users")
    .select(MANAGED_ADMIN_SELECT_COLUMNS)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return (data as unknown as ManagedAdminRow | null) ?? null;
}

async function fetchManagedAdminAccountById(id: string) {
  const row = await fetchManagedAdminRowById(id);
  return mapManagedAdminRow(row);
}

async function fetchManagedAdminRowByIdentifier(identifier: string) {
  const supabase = getSupabaseServiceRoleClient();
  const normalizedIdentifier = normalizeManagedAdminIdentifier(identifier);

  if (!normalizedIdentifier) {
    return null;
  }

  const { data: usernameData, error: usernameError } = await supabase
    .from("managed_admin_users")
    .select(MANAGED_ADMIN_SELECT_COLUMNS)
    .eq("username", normalizedIdentifier)
    .maybeSingle();

  if (usernameError) {
    throw new Error(usernameError.message);
  }

  if (usernameData) {
    return usernameData as unknown as ManagedAdminRow;
  }

  const { data: emailData, error: emailError } = await supabase
    .from("managed_admin_users")
    .select(MANAGED_ADMIN_SELECT_COLUMNS)
    .eq("email", normalizedIdentifier)
    .maybeSingle();

  if (emailError) {
    throw new Error(emailError.message);
  }

  return (emailData as unknown as ManagedAdminRow | null) ?? null;
}

async function countManagedAdminUsers() {
  const supabase = getSupabaseServiceRoleClient();
  const { count, error } = await supabase
    .from("managed_admin_users")
    .select("id", { count: "exact", head: true });

  if (error) {
    throw new Error(error.message);
  }

  return count ?? 0;
}

async function countActiveOwnerAdmins(excludingId?: string) {
  const supabase = getSupabaseServiceRoleClient();
  let query = supabase
    .from("managed_admin_users")
    .select("id", { count: "exact", head: true })
    .eq("role", "OWNER")
    .eq("is_active", true);

  if (typeof excludingId === "string" && excludingId.trim().length > 0) {
    query = query.neq("id", excludingId);
  }

  const { count, error } = await query;

  if (error) {
    throw new Error(error.message);
  }

  return count ?? 0;
}

function buildManagedAdminUpsertPayload({
  username,
  displayName,
  email,
  passwordHash,
  role,
  allowedPanels,
  permissions,
  avatarUrl,
  isActive,
  createdBy,
}: {
  username?: string;
  displayName?: string;
  email?: string | null;
  passwordHash?: string;
  role?: ManagedAdminRole;
  allowedPanels?: AdminPanel[];
  permissions?: string[];
  avatarUrl?: string | null;
  isActive?: boolean;
  createdBy?: string | number | null;
}) {
  const payload: Record<string, unknown> = {};

  if (typeof username === "string") {
    payload.username = username;
  }

  if (typeof displayName === "string") {
    payload.display_name = displayName;
  }

  if (typeof email === "string" || email === null) {
    payload.email = email;
  }

  if (typeof passwordHash === "string") {
    payload.password_hash = passwordHash;
  }

  if (typeof role === "string") {
    payload.role = role;
  }

  if (Array.isArray(allowedPanels)) {
    payload.allowed_panels = allowedPanels;
  }

  if (Array.isArray(permissions)) {
    payload.permissions = permissions;
  }

  if (typeof avatarUrl === "string" || avatarUrl === null) {
    payload.avatar_url = avatarUrl;
  }

  if (typeof isActive === "boolean") {
    payload.is_active = isActive;
  }

  if (typeof createdBy === "string" || typeof createdBy === "number" || createdBy === null) {
    payload.created_by = createdBy;
  }

  return payload;
}

async function touchManagedAdminLastLogin(id: string) {
  const supabase = getSupabaseServiceRoleClient();
  const timestamp = new Date().toISOString();
  const { error } = await supabase
    .from("managed_admin_users")
    .update({
      last_login_at: timestamp,
      updated_at: timestamp,
    })
    .eq("id", id);

  if (error) {
    console.error("[managed-admins] failed to update last login", {
      id,
      error,
    });
  }
}

export async function authenticateManagedAdmin(identifier: string, password: string) {
  const normalizedIdentifier = normalizeManagedAdminIdentifier(identifier);

  if (!normalizedIdentifier || !password) {
    return null;
  }

  const row = await fetchManagedAdminRowByIdentifier(normalizedIdentifier);

  if (!row?.password_hash || !row.is_active) {
    return null;
  }

  const isValid = await verifyManagedAdminPassword(password, row.password_hash);

  if (!isValid) {
    return null;
  }

  const account = mapManagedAdminRow(row);

  if (!account || !account.isActive) {
    return null;
  }

  await touchManagedAdminLastLogin(account.id);

  return buildManagedAdminAccess({
    ...account,
    lastLoginAt: new Date().toISOString(),
  });
}

export async function fetchManagedAdminAccessById(id: string) {
  const account = await fetchManagedAdminAccountById(id);

  if (!account || !account.isActive) {
    return null;
  }

  return buildManagedAdminAccess(account);
}

export async function listManagedAdmins() {
  const supabase = getSupabaseServiceRoleClient();
  const { data, error } = await supabase
    .from("managed_admin_users")
    .select(MANAGED_ADMIN_SELECT_COLUMNS)
    .order("role", { ascending: true })
    .order("created_at", { ascending: false, nullsFirst: false });

  if (error) {
    throw new Error(error.message);
  }

  return ((data ?? []) as unknown as ManagedAdminRow[])
    .map((row) => mapManagedAdminRow(row))
    .filter((row): row is ManagedAdminAccount => Boolean(row));
}

export async function createManagedAdminAccount({
  currentAdmin,
  username,
  password,
  displayName,
  email,
  role,
  allowedPanels,
  permissions,
  avatarUrl,
}: CreateManagedAdminInput) {
  if (!isManagedAdminManagerRole(currentAdmin.role)) {
    throw new Error("Only owner and admin accounts can create managed admin users.");
  }

  const normalizedRole = normalizeManagedAdminRole(role);
  const normalizedUsername = normalizeManagedAdminUsername(username);
  const normalizedEmail = normalizeManagedAdminEmail(email);
  const normalizedDisplayName = normalizeManagedAdminDisplayName(displayName, normalizedUsername);

  if (!normalizedRole) {
    throw new Error("Choose a valid managed admin role.");
  }

  if (!canAssignManagedAdminRole(currentAdmin.role, normalizedRole)) {
    throw new Error("Only the owner account can create another owner.");
  }

  if (!isValidManagedAdminUsername(normalizedUsername)) {
    throw new Error(
      "Username must be 3 to 40 characters and can only use lowercase letters, numbers, dots, dashes, or underscores.",
    );
  }

  if (password.trim().length < 8) {
    throw new Error("Password must be at least 8 characters long.");
  }

  const normalizedPanels = normalizeAdminPanels(
    allowedPanels,
    getDefaultPanelsForAdminRole(normalizedRole),
  );
  const normalizedPermissions = normalizeManagedAdminPermissions(
    permissions,
    getDefaultPermissionsForRole(normalizedRole),
  );

  if (normalizedPanels.length === 0) {
    throw new Error("Choose at least one dashboard tab for this admin.");
  }

  const supabase = getSupabaseServiceRoleClient();
  const passwordHash = await hashManagedAdminPassword(password);
  const { data, error } = await supabase
    .from("managed_admin_users")
    .insert(
      buildManagedAdminUpsertPayload({
        username: normalizedUsername,
        displayName: normalizedDisplayName,
        email: normalizedEmail,
        passwordHash,
        role: normalizedRole,
        allowedPanels: normalizedPanels,
        permissions: normalizedPermissions,
        avatarUrl: avatarUrl?.trim() || null,
        isActive: true,
        createdBy: currentAdmin.managedAdminId,
      }),
    )
    .select(MANAGED_ADMIN_SELECT_COLUMNS)
    .single();

  if (error) {
    if (error.code === "23505") {
      throw new Error("That admin username or email already exists.");
    }

    throw new Error(error.message);
  }

  const account = mapManagedAdminRow(data as unknown as ManagedAdminRow);

  if (!account) {
    throw new Error("We couldn't create that managed admin account.");
  }

  return account;
}

export async function updateManagedAdminAccount({
  currentAdmin,
  id,
  username,
  password,
  displayName,
  email,
  role,
  allowedPanels,
  permissions,
  avatarUrl,
  isActive,
}: UpdateManagedAdminInput) {
  if (!isManagedAdminManagerRole(currentAdmin.role)) {
    throw new Error("Only owner and admin accounts can update managed admin users.");
  }

  const existingAdmin = await fetchManagedAdminAccountById(id);

  if (!existingAdmin) {
    throw new Error("We couldn't find that managed admin account.");
  }

  if (existingAdmin.role === "OWNER" && currentAdmin.role !== "OWNER") {
    throw new Error("Only the owner account can change owner-level admin access.");
  }

  const nextRole = role ? normalizeManagedAdminRole(role) : existingAdmin.role;

  if (!nextRole) {
    throw new Error("Choose a valid managed admin role.");
  }

  if (!canAssignManagedAdminRole(currentAdmin.role, nextRole)) {
    throw new Error("Only the owner account can assign owner-level access.");
  }

  const nextIsActive = typeof isActive === "boolean" ? isActive : existingAdmin.isActive;

  if (
    existingAdmin.role === "OWNER" &&
    (!nextIsActive || nextRole !== "OWNER") &&
    (await countActiveOwnerAdmins(existingAdmin.id)) === 0
  ) {
    throw new Error("At least one active owner account must remain on the admin team.");
  }

  const updates: Record<string, unknown> = {};

  if (typeof username === "string") {
    const normalizedUsername = normalizeManagedAdminUsername(username);

    if (!isValidManagedAdminUsername(normalizedUsername)) {
      throw new Error(
        "Username must be 3 to 40 characters and can only use lowercase letters, numbers, dots, dashes, or underscores.",
      );
    }

    updates.username = normalizedUsername;
  }

  if (typeof displayName === "string") {
    updates.display_name = normalizeManagedAdminDisplayName(
      displayName,
      typeof updates.username === "string" ? (updates.username as string) : existingAdmin.username,
    );
  }

  if (typeof email === "string" || email === null) {
    updates.email = normalizeManagedAdminEmail(email);
  }

  if (typeof role === "string") {
    updates.role = nextRole;

    if (!allowedPanels) {
      updates.allowed_panels = normalizeAdminPanels(
        undefined,
        getDefaultPanelsForAdminRole(nextRole),
      );
    }

    if (!permissions) {
      updates.permissions = getDefaultPermissionsForRole(nextRole);
    }
  }

  if (Array.isArray(allowedPanels)) {
    const normalizedPanels = normalizeAdminPanels(
      allowedPanels,
      getDefaultPanelsForAdminRole(nextRole),
    );

    if (normalizedPanels.length === 0) {
      throw new Error("Choose at least one dashboard tab for this admin.");
    }

    updates.allowed_panels = normalizedPanels;
  }

  if (Array.isArray(permissions)) {
    updates.permissions = normalizeManagedAdminPermissions(
      permissions,
      getDefaultPermissionsForRole(nextRole),
    );
  }

  if (typeof avatarUrl === "string" || avatarUrl === null) {
    updates.avatar_url = avatarUrl?.trim() || null;
  }

  if (typeof isActive === "boolean") {
    updates.is_active = isActive;
  }

  if (typeof password === "string" && password.trim().length > 0) {
    if (password.trim().length < 8) {
      throw new Error("Password must be at least 8 characters long.");
    }

    updates.password_hash = await hashManagedAdminPassword(password);
  }

  if (Object.keys(updates).length === 0) {
    throw new Error("There are no admin access changes to save.");
  }

  updates.updated_at = new Date().toISOString();

  const supabase = getSupabaseServiceRoleClient();
  const { data, error } = await supabase
    .from("managed_admin_users")
    .update(updates)
    .eq("id", id)
    .select(MANAGED_ADMIN_SELECT_COLUMNS)
    .single();

  if (error) {
    if (error.code === "23505") {
      throw new Error("That admin username or email already exists.");
    }

    throw new Error(error.message);
  }

  const account = mapManagedAdminRow(data as unknown as ManagedAdminRow);

  if (!account) {
    throw new Error("We couldn't update that managed admin account.");
  }

  return account;
}

export async function createFirstManagedSuperAdmin() {
  if ((await countManagedAdminUsers()) > 0) {
    throw new Error("Managed admin users already exist. First-time setup is locked.");
  }

  const username = "admin";
  const email = "admin@gmail.com";
  const displayName = "Super Admin";
  const passwordHash = await hashManagedAdminPassword("admin123");
  const allowedPanels = getDefaultPanelsForAdminRole("OWNER");
  const permissions = getDefaultPermissionsForRole("OWNER");

  const supabase = getSupabaseServiceRoleClient();
  const { data, error } = await supabase
    .from("managed_admin_users")
    .insert(
      buildManagedAdminUpsertPayload({
        username,
        displayName,
        email,
        passwordHash,
        role: "OWNER",
        allowedPanels,
        permissions,
        avatarUrl: null,
        isActive: true,
        createdBy: null,
      }),
    )
    .select(MANAGED_ADMIN_SELECT_COLUMNS)
    .single();

  if (error) {
    if (error.code === "23505") {
      throw new Error("The first super admin already exists.");
    }

    throw new Error(error.message);
  }

  const account = mapManagedAdminRow(data as unknown as ManagedAdminRow);

  if (!account) {
    throw new Error("We couldn't create the first managed super admin.");
  }

  return account;
}
