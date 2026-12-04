import { NextResponse, type NextRequest } from "next/server";
import { requireAdminApiAuth } from "../_utils";
import { ADMIN_ROLES } from "@/src/lib/admin-auth";
import {
  createAdminBusinessStats,
  fetchAdminBusinessesFromSupabase,
} from "@/src/lib/supabase-businesses";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const { access, response } = await requireAdminApiAuth(request, ADMIN_ROLES);

  if (response) {
    return response;
  }

  try {
    const businesses = await fetchAdminBusinessesFromSupabase();

    return NextResponse.json({
      admin: access,
      businesses,
      stats: createAdminBusinessStats(businesses),
    });
  } catch (error) {
    console.error("[api/admin/businesses] failed to load admin businesses", error);

    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "We couldn't load admin businesses right now.",
      },
      { status: 500 },
    );
  }
}

