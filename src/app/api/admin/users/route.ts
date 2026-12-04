import { NextResponse, type NextRequest } from "next/server";
import { createAdminForbiddenResponse, requireAdminApiAuth } from "../_utils";
import {
  createCrmEmployee,
  listCrmEmployees,
} from "@/src/lib/crm-employees";

export const runtime = "nodejs";

function readJsonText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export async function GET(request: NextRequest) {
  const { access, response } = await requireAdminApiAuth(request);

  if (response) {
    return response;
  }

  if (!access || access.role !== "OWNER") {
    return createAdminForbiddenResponse();
  }

  try {
    const employees = await listCrmEmployees();

    return NextResponse.json({
      employees,
    });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "We couldn't load employee accounts right now.",
      },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  const { access, response } = await requireAdminApiAuth(request);

  if (response) {
    return response;
  }

  if (!access || access.role !== "OWNER") {
    return createAdminForbiddenResponse();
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

    const employee = await createCrmEmployee({
      name: readJsonText(payload?.name),
      email: readJsonText(payload?.email),
      phone: readJsonText(payload?.phone) || null,
      employeeId: readJsonText(payload?.employeeId),
      password: typeof payload?.password === "string" ? payload.password : "",
      role: readJsonText(payload?.role),
      reportingTo: readJsonText(payload?.reportingTo) || null,
      stateScope: readJsonText(payload?.stateScope) || null,
      cityScope: readJsonText(payload?.cityScope) || null,
      teamCode: readJsonText(payload?.teamCode) || null,
      designation: readJsonText(payload?.designation) || null,
      status: readJsonText(payload?.status) === "INACTIVE" ? "INACTIVE" : "ACTIVE",
    });

    return NextResponse.json({ employee });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "We couldn't create that employee account right now.",
      },
      { status: 400 },
    );
  }
}
