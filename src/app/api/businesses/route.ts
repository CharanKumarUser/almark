import { NextResponse, type NextRequest } from "next/server";
import {
  BusinessSubmissionError,
  createBusinessInSupabase,
  fetchBusinessesFromSupabase,
} from "@/src/lib/supabase-businesses";
import { getOwnerRequestAccess } from "@/src/lib/owner-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;
const PUBLIC_BUSINESSES_API_LIMIT = 200;

function readFormText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function readImageFiles(formData: FormData, key: string) {
  return formData
    .getAll(key)
    .filter((value): value is File => value instanceof File && value.size > 0);
}

function readPlanType(formData: FormData) {
  const value = readFormText(formData, "planType").trim().toUpperCase();

  if (value === "FREE" || value === "BASIC" || value === "PREMIUM") {
    return value;
  }

  return undefined;
}

function getErrorStatus(error: BusinessSubmissionError) {
  if (error.code === "DUPLICATE_SLUG") {
    return 409;
  }

  if (error.code === "INVALID_IMAGE_FILE") {
    return 400;
  }

  if (error.code === "IMAGE_UPLOAD_FAILED") {
    return 502;
  }

  return 400;
}

export async function GET() {
  try {
    const businesses = await fetchBusinessesFromSupabase({ maxRows: PUBLIC_BUSINESSES_API_LIMIT });
    return NextResponse.json(
      { businesses },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      },
    );
  } catch (error) {
    console.error("[api/businesses] failed to load businesses", error);

    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "We couldn't load live businesses right now. Please try again shortly.",
      },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const ratingValue = readFormText(formData, "rating").trim();
    const rating = ratingValue ? Number(ratingValue) : undefined;
    const ownerAccess = await getOwnerRequestAccess(request);

    const business = await createBusinessInSupabase({
      name: readFormText(formData, "name"),
      slug: readFormText(formData, "slug"),
      ownerId: ownerAccess?.userId ?? null,
      category: readFormText(formData, "category"),
      subcategory: readFormText(formData, "subcategory") || undefined,
      city: readFormText(formData, "city"),
      area: readFormText(formData, "area"),
      address: readFormText(formData, "address"),
      phone: readFormText(formData, "phone"),
      description: readFormText(formData, "description"),
      openingTime: readFormText(formData, "openingTime"),
      closingTime: readFormText(formData, "closingTime"),
      imageUrl: readFormText(formData, "imageUrl") || undefined,
      imageFiles: readImageFiles(formData, "imageFiles"),
      rating: Number.isFinite(rating) ? rating : undefined,
      planType: readPlanType(formData),
    });

    return NextResponse.json({ business });
  } catch (error) {
    if (error instanceof BusinessSubmissionError) {
      return NextResponse.json(
        {
          code: error.code,
          message: error.message,
        },
        { status: getErrorStatus(error) },
      );
    }

    console.error("[api/businesses] unexpected business submission failure", error);

    return NextResponse.json(
      {
        code: "INSERT_FAILED",
        message:
          error instanceof Error
            ? error.message
            : "We couldn't submit this business right now. Please try again.",
      },
      { status: 500 },
    );
  }
}
