import { NextResponse, type NextRequest } from "next/server";
import { createAdminForbiddenResponse, requireAdminApiAuth } from "../../_utils";
import {
  deleteCrmEmployee,
  getCrmEmployeeById,
  updateCrmEmployee,
} from "@/src/lib/crm-employees";

export const runtime = "nodejs";

function parseManagedAdminId(value: string) {
  const normalizedValue = value.trim();
  return normalizedValue.length > 0 ? normalizedValue : null;
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { access, response } = await requireAdminApiAuth(request);

  if (response) {
    return response;
  }

  if (!access || access.role !== "OWNER") {
    return createAdminForbiddenResponse();
  }

  const adminId = parseManagedAdminId((await params).id);

  if (!adminId) {
    return NextResponse.json(
      {
        message: "Invalid admin id.",
      },
      { status: 400 },
    );
  }

  try {
    const payload = (await request.json().catch(() => null)) as
      | {
          name?: unknown;
          password?: unknown;
          email?: unknown;
          phone?: unknown;
          employeeId?: unknown;
          role?: unknown;
          reportingTo?: unknown;
          stateScope?: unknown;
          cityScope?: unknown;
          teamCode?: unknown;
          designation?: unknown;
          status?: unknown;
        }
      | null;

    if (adminId === access.userId) {
      const existing = await getCrmEmployeeById(adminId);
      const requestedReportingTo =
        typeof payload?.reportingTo === "string"
          ? payload.reportingTo
          : payload?.reportingTo === null
            ? null
            : existing?.reportingTo;
      const changesOwnAccess =
        payload?.status === "INACTIVE" ||
        (typeof payload?.role === "string" && payload.role !== existing?.role) ||
        (payload?.reportingTo !== undefined && requestedReportingTo !== existing?.reportingTo);

      if (changesOwnAccess) {
        return NextResponse.json(
          { message: "You cannot change your own role, manager, or active status." },
          { status: 400 },
        );
      }
    }

    const employee = await updateCrmEmployee(adminId, {
      name: typeof payload?.name === "string" ? payload.name : undefined,
      resetPassword: typeof payload?.password === "string" ? payload.password : undefined,
      email:
        typeof payload?.email === "string"
          ? payload.email
          : undefined,
      phone:
        typeof payload?.phone === "string"
          ? payload.phone
          : payload?.phone === null
            ? null
            : undefined,
      employeeId: typeof payload?.employeeId === "string" ? payload.employeeId : undefined,
      role: typeof payload?.role === "string" ? payload.role : undefined,
      reportingTo:
        typeof payload?.reportingTo === "string"
          ? payload.reportingTo
          : payload?.reportingTo === null
            ? null
            : undefined,
      stateScope: typeof payload?.stateScope === "string" ? payload.stateScope : undefined,
      cityScope: typeof payload?.cityScope === "string" ? payload.cityScope : undefined,
      teamCode: typeof payload?.teamCode === "string" ? payload.teamCode : undefined,
      designation: typeof payload?.designation === "string" ? payload.designation : undefined,
      status:
        payload?.status === "ACTIVE" || payload?.status === "INACTIVE"
          ? payload.status
          : undefined,
    });

    return NextResponse.json({ employee });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "We couldn't update that employee account right now.",
      },
      { status: 400 },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { access, response } = await requireAdminApiAuth(request);
  if (response) return response;
  if (!access || access.role !== "OWNER") {
    return createAdminForbiddenResponse();
  }

  const adminId = parseManagedAdminId((await params).id);
  if (!adminId) {
    return NextResponse.json({ message: "Invalid employee id." }, { status: 400 });
  }

  if (adminId === access.userId) {
    return NextResponse.json(
      { message: "You cannot delete your own employee account." },
      { status: 400 },
    );
  }

  try {
    await deleteCrmEmployee(adminId);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "We couldn't delete that employee account right now.",
      },
      { status: 400 },
    );
  }
}
