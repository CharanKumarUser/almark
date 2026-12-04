import { NextResponse, type NextRequest } from "next/server";
import { createAdminForbiddenResponse, requireAdminApiAuth } from "../../_utils";
import { ADMIN_ROLES } from "@/src/lib/admin-auth";
import { getCrmEmployeeById, getLeadScopeEmployeeIds } from "@/src/lib/crm-employees";
import {
  CRM_LEAD_STATUSES,
  canAssignLeadToRole,
  canTransferBetweenRoles,
  canViewAllLeads,
  type CrmRole,
} from "@/src/lib/crm-rbac";
import {
  assignLeadInSupabase,
  fetchLeadByIdFromSupabase,
  transferLeadInSupabase,
  updateLeadStatusScopedInSupabase,
  type LeadStatus,
} from "@/src/lib/supabase-leads";

export const runtime = "nodejs";
function mapAdminRoleToCrm(role: "OWNER" | "ADMIN" | "REVIEWER") {
  if (role === "OWNER") return "SUPER_ADMIN" as const;
  if (role === "ADMIN") return "ASM" as const;
  return "RM" as const;
}

function getCrmRole(access: { role: "OWNER" | "ADMIN" | "REVIEWER"; crmRole?: CrmRole }) {
  return access.crmRole ?? mapAdminRoleToCrm(access.role);
}

function isLeadStatus(value: unknown): value is LeadStatus {
  return CRM_LEAD_STATUSES.includes(value as LeadStatus);
}

function readOptionalText(value: unknown) {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : null;
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { access, response } = await requireAdminApiAuth(request, ADMIN_ROLES);

  if (response) {
    return response;
  }

  try {
    const { id } = await context.params;
    const leadId = Number(id);
    const payload = (await request.json().catch(() => null)) as
      | {
          status?: unknown;
          remarks?: unknown;
          followUpDate?: unknown;
        }
      | null;

    if (!Number.isInteger(leadId) || leadId <= 0 || !isLeadStatus(payload?.status)) {
      return NextResponse.json(
        {
          message: "A valid lead id and status are required.",
        },
        { status: 400 },
      );
    }

    if (!access) {
      return NextResponse.json({ message: "Unauthorized admin request." }, { status: 401 });
    }
    const crmRole = getCrmRole(access);
    const scope = await getLeadScopeEmployeeIds({
      employeeId: access.userId,
      role: crmRole,
    });
    const lead = await updateLeadStatusScopedInSupabase({
      leadId,
      status: payload.status as LeadStatus,
      allowedEmployeeIds: scope,
      allowAll: canViewAllLeads(crmRole),
      remarks: typeof payload.remarks === "string" ? payload.remarks.trim() || null : undefined,
      followUpDate:
        typeof payload.followUpDate === "string" ? payload.followUpDate.trim() || null : undefined,
      updatedBy: access.userId,
    });

    return NextResponse.json({ lead });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "We couldn't update the lead status right now.",
      },
      { status: 500 },
    );
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { access, response } = await requireAdminApiAuth(request, ADMIN_ROLES);

  if (response) {
    return response;
  }

  if (!access) {
    return createAdminForbiddenResponse();
  }

  try {
    const { id } = await context.params;
    const leadId = Number(id);
    const payload = (await request.json().catch(() => null)) as
      | {
          assignedTo?: unknown;
          transferReason?: unknown;
        }
      | null;

    if (!Number.isInteger(leadId) || leadId <= 0) {
      return NextResponse.json({ message: "A valid lead id is required." }, { status: 400 });
    }

    const assignedTo =
      typeof payload?.assignedTo === "string" && payload.assignedTo.trim().length > 0
        ? payload.assignedTo.trim()
        : null;

    const crmRole = getCrmRole(access);
    if (!assignedTo && !canViewAllLeads(crmRole)) {
      return createAdminForbiddenResponse();
    }

    const existingLead = await fetchLeadByIdFromSupabase(leadId);
    if (!existingLead) {
      return NextResponse.json({ message: "Lead not found." }, { status: 404 });
    }

    if (assignedTo) {
      const employee = await getCrmEmployeeById(assignedTo);
      if (!employee || employee.status !== "ACTIVE") {
        return NextResponse.json({ message: "Assigned employee not found or inactive." }, { status: 400 });
      }
      if (!canAssignLeadToRole(crmRole, employee.role)) {
        return NextResponse.json({ message: "Your role cannot assign leads to that employee role." }, { status: 403 });
      }

      const actorScope = await getLeadScopeEmployeeIds({ employeeId: access.userId, role: crmRole });
      if (!canViewAllLeads(crmRole) && !actorScope.includes(assignedTo)) {
        return NextResponse.json({ message: "That employee is outside your reporting hierarchy." }, { status: 403 });
      }

      if (existingLead.assignedTo && existingLead.assignedTo !== assignedTo) {
        const oldEmployee = await getCrmEmployeeById(existingLead.assignedTo);
        if (!canTransferBetweenRoles(crmRole, oldEmployee?.role ?? null, employee.role)) {
          return NextResponse.json({ message: "Your role cannot transfer between those owners." }, { status: 403 });
        }

        const lead = await transferLeadInSupabase({
          leadId,
          oldOwner: existingLead.assignedTo,
          newOwner: assignedTo,
          transferReason: readOptionalText(payload?.transferReason),
          transferredBy: access.userId,
          ownerRole: employee.role,
        });
        return NextResponse.json({ lead });
      }
    }

    const targetEmployee = assignedTo ? await getCrmEmployeeById(assignedTo) : null;
    const lead = await assignLeadInSupabase({
      leadId,
      assignedTo,
      assignedBy: access.userId,
      ownerRole: targetEmployee?.role ?? null,
    });

    return NextResponse.json({ lead });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "We couldn't assign that lead right now.",
      },
      { status: 500 },
    );
  }
}
