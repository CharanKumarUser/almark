import { NextResponse, type NextRequest } from "next/server";
import { createAdminForbiddenResponse, requireAdminApiAuth } from "../../_utils";
import type { AdminRole } from "@/src/lib/admin-auth";
import { fetchImportBatches } from "@/src/lib/supabase-admin-platform";

export const runtime = "nodejs";

const IMPORT_ROLES: readonly AdminRole[] = ["OWNER"];

export async function GET(request: NextRequest) {
  const { access, response } = await requireAdminApiAuth(request, IMPORT_ROLES);

  if (response) {
    return response;
  }

  if (!access || !IMPORT_ROLES.includes(access.role)) {
    return createAdminForbiddenResponse();
  }

  const limit = Math.min(50, Math.max(1, Number(request.nextUrl.searchParams.get("limit") ?? 20)));

  try {
    const batches = await fetchImportBatches(limit);
    return NextResponse.json({ batches });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "We couldn't load import history.",
      },
      { status: 500 },
    );
  }
}

