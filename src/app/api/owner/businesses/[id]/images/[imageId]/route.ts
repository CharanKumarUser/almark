import { NextResponse, type NextRequest } from "next/server";
import {
  deleteOwnerBusinessImageInSupabase,
  setOwnerBusinessCoverImageInSupabase,
} from "@/src/lib/supabase-businesses";
import {
  parseOwnerBusinessId,
  parseOwnerImageId,
  requireOwnerApiAuth,
} from "../../../../_utils";

export const runtime = "nodejs";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; imageId: string }> },
) {
  const auth = await requireOwnerApiAuth(request);

  if (auth.response) {
    return auth.response;
  }

  const { id, imageId } = await params;
  const businessId = parseOwnerBusinessId(id);
  const parsedImageId = parseOwnerImageId(imageId);

  if (!businessId || !parsedImageId) {
    return NextResponse.json(
      {
        message: "Invalid business image id.",
      },
      { status: 400 },
    );
  }

  try {
    const payload = (await request.json().catch(() => null)) as
      | {
          isCover?: unknown;
        }
      | null;

    if (payload?.isCover !== true) {
      return NextResponse.json(
        {
          message: "Only cover image updates are supported.",
        },
        { status: 400 },
      );
    }

    const business = await setOwnerBusinessCoverImageInSupabase({
      ownerId: auth.access.userId,
      businessId,
      imageId: parsedImageId,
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
            : "We couldn't update the cover image right now.",
      },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; imageId: string }> },
) {
  const auth = await requireOwnerApiAuth(request);

  if (auth.response) {
    return auth.response;
  }

  const { id, imageId } = await params;
  const businessId = parseOwnerBusinessId(id);
  const parsedImageId = parseOwnerImageId(imageId);

  if (!businessId || !parsedImageId) {
    return NextResponse.json(
      {
        message: "Invalid business image id.",
      },
      { status: 400 },
    );
  }

  try {
    const business = await deleteOwnerBusinessImageInSupabase({
      ownerId: auth.access.userId,
      businessId,
      imageId: parsedImageId,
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
            : "We couldn't remove that business image right now.",
      },
      { status: 500 },
    );
  }
}
