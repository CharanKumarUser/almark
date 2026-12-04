import { NextResponse, type NextRequest } from "next/server";
import {
  addOwnerBusinessImagesInSupabase,
  BusinessSubmissionError,
} from "@/src/lib/supabase-businesses";
import { parseOwnerBusinessId, requireOwnerApiAuth } from "../../../_utils";

export const runtime = "nodejs";

function readImageFiles(formData: FormData, key: string) {
  return formData
    .getAll(key)
    .filter((value): value is File => value instanceof File && value.size > 0);
}

export async function POST(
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
    const formData = await request.formData();
    const files = readImageFiles(formData, "imageFiles");

    if (files.length === 0) {
      return NextResponse.json(
        {
          message: "Upload at least one image.",
        },
        { status: 400 },
      );
    }

    const business = await addOwnerBusinessImagesInSupabase({
      ownerId: auth.access.userId,
      businessId,
      files,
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
            : "We couldn't upload the business images right now.",
      },
      {
        status:
          error instanceof BusinessSubmissionError && error.code === "INVALID_IMAGE_FILE"
            ? 400
            : 500,
      },
    );
  }
}
