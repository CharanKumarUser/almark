import { NextResponse, type NextRequest } from "next/server";
import { parseAdminBusinessId, requireAdminApiAuth } from "../../../_utils";
import { ADMIN_ROLES } from "@/src/lib/admin-auth";
import { approveBusinessInSupabase } from "@/src/lib/supabase-businesses";

export const runtime = "nodejs";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { response } = await requireAdminApiAuth(request, ADMIN_ROLES);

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

  try {
    const business = await approveBusinessInSupabase(businessId);
    return NextResponse.json({ business });
  } catch (error) {
    console.error("[api/admin/businesses/approve] failed to approve business", error);

    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "We couldn't approve this business right now.",
      },
      { status: 500 },
    );
  }
}
