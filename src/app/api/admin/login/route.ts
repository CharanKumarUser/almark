import { NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  createAdminSessionValue,
  getAdminSessionCookieOptions,
  type AdminRole,
} from "@/src/lib/admin-auth";
import type { AdminPanel } from "@/src/lib/admin-panels";
import { authenticateCrmEmployee } from "@/src/lib/crm-employees";

export const runtime = "nodejs";

function mapEmployeeRoleToAdminRole(role: string): AdminRole {
  if (role === "SUPER_ADMIN") return "OWNER";
  if (role === "NSM" || role === "RSM" || role === "ASM") return "ADMIN";
  return "REVIEWER";
}

export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json().catch(() => null)) as
      | {
          identifier?: unknown;
          email?: unknown;
          password?: unknown;
        }
      | null;
    const identifierValue =
      typeof payload?.identifier === "string"
        ? payload.identifier.trim().toLowerCase()
        : typeof payload?.email === "string"
          ? payload.email.trim().toLowerCase()
          : "";
    const password = typeof payload?.password === "string" ? payload.password : "";

    if (!identifierValue || !password) {
      return NextResponse.json(
        {
          message: "Email or username and password are required.",
        },
        { status: 400 },
      );
    }

    const crmAccess = await authenticateCrmEmployee(identifierValue, password);

    if (!crmAccess) {
      return NextResponse.json(
        {
          message: "Invalid employee username, email, or password.",
        },
        { status: 401 },
      );
    }

    const adminAccess = {
      userId: crmAccess.employee.id,
      email: crmAccess.employee.email,
      role: mapEmployeeRoleToAdminRole(crmAccess.employee.role),
      authType: "CRM" as const,
      crmRole: crmAccess.employee.role,
      username: crmAccess.employee.employeeId,
      displayName: crmAccess.employee.name,
      allowedPanels: ["businesses", "queue", "leads", "team"] as AdminPanel[],
      permissions: [],
      managedAdminId: crmAccess.employee.id,
    };

    const response = NextResponse.json({
      success: true,
      admin: {
        authType: adminAccess.authType,
        email: adminAccess.email,
        role: adminAccess.role,
        crmRole: adminAccess.crmRole,
        username: adminAccess.username ?? null,
        displayName: adminAccess.displayName ?? null,
      },
    });
    response.cookies.set(
      ADMIN_SESSION_COOKIE,
      createAdminSessionValue(adminAccess),
      getAdminSessionCookieOptions(),
    );

    return response;
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "We couldn't sign in to the admin dashboard right now.",
      },
      { status: 500 },
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true });
  response.cookies.set(ADMIN_SESSION_COOKIE, "", {
    ...getAdminSessionCookieOptions(),
    maxAge: 0,
  });
  return response;
}
