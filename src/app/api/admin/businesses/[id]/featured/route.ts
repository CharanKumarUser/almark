import { NextResponse, type NextRequest } from "next/server";
import { parseAdminBusinessId, requireAdminApiAuth } from "../../../_utils";
import type { AdminRole } from "@/src/lib/admin-auth";
import { setBusinessFeaturedInSupabase } from "@/src/lib/supabase-businesses";

export const runtime = "nodejs";
const FEATURED_ROLES: readonly AdminRole[] = ["OWNER", "ADMIN"];

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { response } = await requireAdminApiAuth(request, FEATURED_ROLES);

  if (response) {
    return response;
  }

  const { id: rawId } = await context.params;
  const businessId = parseAdminBusinessId(rawId);

  if (!businessId) {
    return NextResponse.json(
      {
        message: "Invalid business id.",
      },
      { status: 400 },
    );
  }

  const payload = (await request.json().catch(() => null)) as
    | {
        isFeatured?: unknown;
      }
    | null;

  if (typeof payload?.isFeatured !== "boolean") {
    return NextResponse.json(
      {
        message: "A boolean `isFeatured` value is required.",
      },
      { status: 400 },
    );
  }

  try {
    const business = await setBusinessFeaturedInSupabase(businessId, payload.isFeatured);
    return NextResponse.json({ business });
  } catch (error) {
    console.error("[api/admin/businesses/featured] failed to update featured state", error);

    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "We couldn't update the featured state right now.",
      },
      { status: 500 },
    );
  }
}
