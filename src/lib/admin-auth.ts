import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { fetchCrmAccessById } from "./crm-employees";
import { normalizeCrmRole, type CrmRole } from "./crm-rbac";
import { getDefaultPanelsForAdminRole, normalizeAdminPanels, type AdminPanel } from "./admin-panels";

export const ADMIN_SESSION_COOKIE = "allmark_admin_session";
export const ADMIN_ROLES = ["OWNER", "ADMIN", "REVIEWER"] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

export interface AdminAccess {
  userId: string; // crm employee id
  email: string;
  role: AdminRole;
  authType: "CRM" | "MANAGED";
  crmRole?: CrmRole;
  allowedPanels: AdminPanel[];
  permissions: string[];
  username?: string | null;
  displayName?: string | null;
  avatarUrl?: string | null;
  managedAdminId: string;
}

interface AdminSessionPayload extends AdminAccess {
  issuedAt: string;
  expiresAt: string;
}

const ADMIN_SESSION_MAX_AGE_SECONDS = 60 * 60 * 12;

function getAdminSessionSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET ?? process.env.ADMIN_SECRET;

  if (!secret) {
    throw new Error(
      "ADMIN_SESSION_SECRET is missing. Add it to the root `.env.local` before using admin routes.",
    );
  }

  return secret;
}

function normalizeAdminRole(value: string | null | undefined): AdminRole | null {
  switch (value?.trim().toUpperCase()) {
    case "SUPER_ADMIN":
    case "OWNER":
      return "OWNER";
    case "NSM":
    case "RSM":
    case "ASM":
    case "ADMIN":
      return "ADMIN";
    case "RM":
    case "REVIEWER":
      return "REVIEWER";
    default:
      return null;
  }
}

function signAdminSessionPayload(payload: string) {
  return createHmac("sha256", getAdminSessionSecret()).update(payload).digest("hex");
}

function safeCompare(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);

  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return timingSafeEqual(leftBuffer, rightBuffer);
}

function encodeSessionPayload(payload: AdminSessionPayload) {
  return Buffer.from(JSON.stringify(payload)).toString("base64url");
}

function decodeSessionPayload(value: string) {
  try {
    const parsedValue = JSON.parse(Buffer.from(value, "base64url").toString("utf8")) as
      | Partial<AdminSessionPayload>
      | null;

    if (!parsedValue) {
      return null;
    }

    const role = normalizeAdminRole(
      typeof parsedValue.role === "string" ? parsedValue.role : undefined,
    );
    if (
      typeof parsedValue.userId !== "string" ||
      parsedValue.userId.trim().length === 0 ||
      typeof parsedValue.email !== "string" ||
      parsedValue.email.trim().length === 0 ||
      !role ||
      typeof parsedValue.issuedAt !== "string" ||
      typeof parsedValue.expiresAt !== "string"
    ) {
      return null;
    }

    const expiresAt = new Date(parsedValue.expiresAt);

    if (Number.isNaN(expiresAt.getTime()) || expiresAt.getTime() <= Date.now()) {
      return null;
    }

    const crmRole =
      typeof parsedValue.crmRole === "string"
        ? normalizeCrmRole(parsedValue.crmRole)
        : null;

    return {
      userId: parsedValue.userId,
      email: parsedValue.email,
      role,
      crmRole: crmRole ?? undefined,
      authType: "CRM",
      username:
        typeof parsedValue.username === "string" && parsedValue.username.trim().length > 0
          ? parsedValue.username
          : null,
      displayName:
        typeof parsedValue.displayName === "string" && parsedValue.displayName.trim().length > 0
          ? parsedValue.displayName
          : null,
      allowedPanels: normalizeAdminPanels(
        Array.isArray(parsedValue.allowedPanels) ? parsedValue.allowedPanels : undefined,
        getDefaultPanelsForAdminRole(role),
      ),
      permissions: Array.isArray(parsedValue.permissions)
        ? parsedValue.permissions.filter((item): item is string => typeof item === "string")
        : [],
      managedAdminId: parsedValue.userId,
      issuedAt: parsedValue.issuedAt,
      expiresAt: parsedValue.expiresAt,
    } satisfies AdminSessionPayload;
  } catch {
    return null;
  }
}

function parseAdminSessionValue(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  const separatorIndex = value.lastIndexOf(".");

  if (separatorIndex === -1) {
    return null;
  }

  const payload = value.slice(0, separatorIndex);
  const signature = value.slice(separatorIndex + 1);

  if (!payload || !signature) {
    return null;
  }

  if (!safeCompare(signature, signAdminSessionPayload(payload))) {
    return null;
  }

  return decodeSessionPayload(payload);
}

function isRoleAllowed(role: AdminRole, allowedRoles: readonly AdminRole[]) {
  return allowedRoles.includes(role);
}

async function getAdminAccessFromCookieValue(
  cookieValue: string | null | undefined,
  allowedRoles: readonly AdminRole[] = ADMIN_ROLES,
) {
  const session = parseAdminSessionValue(cookieValue);

  if (!session) {
    return null;
  }

  const crmAccess = await fetchCrmAccessById(session.userId);
  if (!crmAccess) {
    return null;
  }
  const mappedRole = normalizeAdminRole(crmAccess.employee.role);
  if (!mappedRole || !isRoleAllowed(mappedRole, allowedRoles)) return null;
  return {
    userId: crmAccess.employee.id,
    email: crmAccess.employee.email,
    role: mappedRole,
    authType: "CRM",
    crmRole: crmAccess.employee.role,
    username: crmAccess.employee.employeeId,
    displayName: crmAccess.employee.name,
    allowedPanels: getDefaultPanelsForAdminRole(mappedRole),
    permissions: mappedRole === "OWNER" ? ["employees:manage", "leads:all"] : ["leads:view"],
    managedAdminId: crmAccess.employee.id,
  } satisfies AdminAccess;
}

export function createAdminSessionValue(access: AdminAccess) {
  const issuedAt = new Date();
  const expiresAt = new Date(issuedAt.getTime() + ADMIN_SESSION_MAX_AGE_SECONDS * 1000);
  const payload = encodeSessionPayload({
    ...access,
    issuedAt: issuedAt.toISOString(),
    expiresAt: expiresAt.toISOString(),
  });

  return `${payload}.${signAdminSessionPayload(payload)}`;
}

export function getAdminSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "strict" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ADMIN_SESSION_MAX_AGE_SECONDS,
  };
}

export async function getAdminRequestAccess(
  request: NextRequest,
  allowedRoles: readonly AdminRole[] = ADMIN_ROLES,
) {
  return getAdminAccessFromCookieValue(
    request.cookies.get(ADMIN_SESSION_COOKIE)?.value,
    allowedRoles,
  );
}

export async function requireAdminPageAccess(
  allowedRoles: readonly AdminRole[] = ADMIN_ROLES,
) {
  const cookieStore = await cookies();
  const access = await getAdminAccessFromCookieValue(
    cookieStore.get(ADMIN_SESSION_COOKIE)?.value,
    allowedRoles,
  );

  if (!access) {
    redirect("/admin/login");
  }

  return access;
}

export async function redirectAuthenticatedAdmin() {
  const cookieStore = await cookies();
  const access = await getAdminAccessFromCookieValue(cookieStore.get(ADMIN_SESSION_COOKIE)?.value);

  if (access) {
    redirect("/admin");
  }
}
