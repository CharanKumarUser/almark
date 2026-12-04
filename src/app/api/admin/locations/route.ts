import { NextResponse, type NextRequest } from "next/server";
import { createAdminForbiddenResponse, requireAdminApiAuth } from "../_utils";
import type { AdminRole } from "@/src/lib/admin-auth";
import { createLocationAlias, fetchLocationAliases } from "@/src/lib/supabase-admin-platform";

export const runtime = "nodejs";

const MANAGE_ROLES: readonly AdminRole[] = ["OWNER"];

export async function GET(request: NextRequest) {
  const { response } = await requireAdminApiAuth(request, MANAGE_ROLES);

  if (response) {
    return response;
  }

  try {
    const aliases = await fetchLocationAliases();
    return NextResponse.json({ aliases });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "We couldn't load location aliases.",
      },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  const { access, response } = await requireAdminApiAuth(request, MANAGE_ROLES);

  if (response) {
    return response;
  }

  if (!access || !MANAGE_ROLES.includes(access.role)) {
    return createAdminForbiddenResponse();
  }

  try {
    const payload = (await request.json()) as {
      alias?: string;
      canonicalName?: string;
      kind?: "city" | "state" | "area";
      stateName?: string;
    };

    if (!payload.alias?.trim() || !payload.canonicalName?.trim() || !payload.kind) {
      return NextResponse.json(
        { message: "Alias, canonical name, and kind are required." },
        { status: 400 },
      );
    }

    const created = await createLocationAlias({
      alias: payload.alias.trim(),
      canonicalName: payload.canonicalName.trim(),
      kind: payload.kind,
      stateName: payload.stateName,
    });

    return NextResponse.json({ alias: created }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "We couldn't create this location alias.",
      },
      { status: 500 },
    );
  }
}

