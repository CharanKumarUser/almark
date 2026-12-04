import { NextResponse, type NextRequest } from "next/server";
import { requireAdminApiAuth } from "../_utils";
import { fetchAdminListingsPaginated } from "@/src/lib/supabase-businesses";

export const runtime = "nodejs";

function readNumber(value: string | null, fallback: number) {
  const parsed = Number(value ?? "");
  return Number.isFinite(parsed) ? parsed : fallback;
}

export async function GET(request: NextRequest) {
  const { access, response } = await requireAdminApiAuth(request);

  if (response) {
    return response;
  }

  const params = request.nextUrl.searchParams;

  try {
    const result = await fetchAdminListingsPaginated({
      page: readNumber(params.get("page"), 1),
      pageSize: readNumber(params.get("pageSize"), 25),
      status: params.get("status") ?? undefined,
      category: params.get("category") ?? undefined,
      city: params.get("city") ?? undefined,
      state: params.get("state") ?? undefined,
      search: params.get("search") ?? params.get("q") ?? undefined,
      sourceType: params.get("sourceType") ?? undefined,
    });

    return NextResponse.json({
      admin: access,
      ...result,
    });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "We couldn't load admin listings right now.",
      },
      { status: 500 },
    );
  }
}

