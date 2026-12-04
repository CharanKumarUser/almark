import { NextResponse, type NextRequest } from "next/server";
import { parseAdminBusinessId, requireAdminApiAuth } from "../../_utils";
import type { AdminRole } from "@/src/lib/admin-auth";
import {
  deleteBusinessInSupabase,
  updateAdminBusinessInSupabase,
} from "@/src/lib/supabase-businesses";

export const runtime = "nodejs";
const MANAGE_ROLES: readonly AdminRole[] = ["OWNER", "ADMIN"];

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { response } = await requireAdminApiAuth(request, MANAGE_ROLES);

  if (response) {
    return response;
  }

  const { id: rawId } = await context.params;
  const businessId = parseAdminBusinessId(rawId);

  if (!businessId) {
    return NextResponse.json({ message: "Invalid business id." }, { status: 400 });
  }

  try {
    const payload = (await request.json()) as {
      name?: string;
      category?: string;
      subcategory?: string | null;
      city?: string;
      state?: string | null;
      phone?: string;
      email?: string | null;
      description?: string;
    };

    const business = await updateAdminBusinessInSupabase(businessId, payload);

    if (!business) {
      return NextResponse.json({ message: "Business not found." }, { status: 404 });
    }

    return NextResponse.json({ business });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "We couldn't update this listing right now.",
      },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { response } = await requireAdminApiAuth(request, MANAGE_ROLES);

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
    const business = await deleteBusinessInSupabase(businessId);

    if (!business) {
      return NextResponse.json(
        {
          message: "Business not found.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({ business });
  } catch (error) {
    console.error("[api/admin/businesses/delete] failed to delete business", error);

    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "We couldn't delete this business right now.",
      },
      { status: 500 },
    );
  }
}
