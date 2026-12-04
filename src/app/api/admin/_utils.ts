import { NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_ROLES,
  type AdminRole,
  getAdminRequestAccess,
} from "@/src/lib/admin-auth";

export async function requireAdminApiAuth(
  request: NextRequest,
  allowedRoles: readonly AdminRole[] = ADMIN_ROLES,
) {
  const access = await getAdminRequestAccess(request, allowedRoles);

  if (access) {
    return {
      access,
      response: null,
    };
  }

  return {
    access: null,
    response: NextResponse.json(
      {
        message: "Unauthorized admin request.",
      },
      { status: 401 },
    ),
  };
}

export function createAdminForbiddenResponse() {
  return NextResponse.json(
    {
      message: "You do not have permission to perform this admin action.",
    },
    { status: 403 },
  );
}

export function parseAdminBusinessId(value: string) {
  const parsedId = Number(value);

  if (!Number.isInteger(parsedId) || parsedId <= 0) {
    return null;
  }

  return parsedId;
}

