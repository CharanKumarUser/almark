import { NextResponse, type NextRequest } from "next/server";
import { parseOwnerBusinessId, requireOwnerApiAuth } from "../../_utils";
import {
  fetchOwnerBusinessByIdFromSupabase,
  updateOwnerBusinessInSupabase,
} from "@/src/lib/supabase-businesses";

export const runtime = "nodejs";

function readJsonText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireOwnerApiAuth(request);

  if (auth.response) {
    return auth.response;
  }

  const businessId = parseOwnerBusinessId((await params).id);

  if (!businessId) {
    return NextResponse.json(
      {
        message: "Invalid business id.",
      },
      { status: 400 },
    );
  }

  try {
    const business = await fetchOwnerBusinessByIdFromSupabase(auth.access.userId, businessId);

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
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "We couldn't load that business right now.",
      },
      { status: 500 },
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireOwnerApiAuth(request);

  if (auth.response) {
    return auth.response;
  }

  const businessId = parseOwnerBusinessId((await params).id);

  if (!businessId) {
    return NextResponse.json(
      {
        message: "Invalid business id.",
      },
      { status: 400 },
    );
  }

  try {
    const payload = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    const business = await updateOwnerBusinessInSupabase({
      ownerId: auth.access.userId,
      businessId,
      input: {
        name: readJsonText(payload?.name),
        category: readJsonText(payload?.category),
        subcategory: readJsonText(payload?.subcategory) || undefined,
        city: readJsonText(payload?.city),
        area: readJsonText(payload?.area),
        address: readJsonText(payload?.address),
        phone: readJsonText(payload?.phone),
        description: readJsonText(payload?.description),
        openingTime: readJsonText(payload?.openingTime),
        closingTime: readJsonText(payload?.closingTime),
      },
    });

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
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "We couldn't save those business changes right now.",
      },
      { status: 500 },
    );
  }
}
