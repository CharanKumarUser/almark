import { NextResponse, type NextRequest } from "next/server";
import { requireAdminApiAuth } from "../_utils";
import { ADMIN_ROLES } from "@/src/lib/admin-auth";
import { getLeadScopeEmployeeIds, listCrmEmployees } from "@/src/lib/crm-employees";
import { canAssignLeadToRole, canViewAllLeads, type CrmRole } from "@/src/lib/crm-rbac";
import { fetchScopedAdminLeadsFromSupabase } from "@/src/lib/supabase-leads";

export const runtime = "nodejs";
function mapAdminRoleToCrm(role: "OWNER" | "ADMIN" | "REVIEWER") {
  if (role === "OWNER") return "SUPER_ADMIN" as const;
  if (role === "ADMIN") return "ASM" as const;
  return "RM" as const;
}

function getCrmRole(access: { role: "OWNER" | "ADMIN" | "REVIEWER"; crmRole?: CrmRole }) {
  return access.crmRole ?? mapAdminRoleToCrm(access.role);
}

export async function GET(request: NextRequest) {
  const { access, response } = await requireAdminApiAuth(request, ADMIN_ROLES);

  if (response) {
    return response;
  }

  try {
    if (!access) {
      return NextResponse.json({ message: "Unauthorized admin request." }, { status: 401 });
    }
    const crmRole = getCrmRole(access);
    const employeeScope = await getLeadScopeEmployeeIds({
      employeeId: access.userId,
      role: crmRole,
    });
    const leads = await fetchScopedAdminLeadsFromSupabase({
      employeeIds: canViewAllLeads(crmRole) ? undefined : employeeScope,
      includeUnassigned: canViewAllLeads(crmRole),
    });
    const employees = await listCrmEmployees();
    const assignableEmployees = employees
      .filter((employee) => employee.status === "ACTIVE" && canAssignLeadToRole(crmRole, employee.role))
      .map((employee) => ({
        id: employee.id,
        name: employee.name,
        employeeId: employee.employeeId,
        role: employee.role,
        reportingTo: employee.reportingTo,
      }));

    return NextResponse.json({
      admin: access,
      leads,
      assignableEmployees,
    });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "We couldn't load admin leads right now.",
      },
      { status: 500 },
    );
  }
}
