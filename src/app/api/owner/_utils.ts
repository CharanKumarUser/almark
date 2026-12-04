import { NextResponse, type NextRequest } from "next/server";
import { getOwnerRequestAccess } from "@/src/lib/owner-auth";

export async function requireOwnerApiAuth(request: NextRequest) {
  const access = await getOwnerRequestAccess(request);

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
        message: "Unauthorized owner request.",
      },
      { status: 401 },
    ),
  };
}

export function parseOwnerBusinessId(value: string) {
  const parsedId = Number(value);

  if (!Number.isInteger(parsedId) || parsedId <= 0) {
    return null;
  }

  return parsedId;
}

export function parseOwnerImageId(value: string) {
  const parsedId = Number(value);

  if (!Number.isInteger(parsedId) || parsedId <= 0) {
    return null;
  }

  return parsedId;
}
