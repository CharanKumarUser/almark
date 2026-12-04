import { NextResponse, type NextRequest } from "next/server";
import { getOwnerRequestAccess } from "@/src/lib/owner-auth";
import { fetchOwnerLeadsFromSupabase } from "@/src/lib/supabase-leads";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const owner = await getOwnerRequestAccess(request);

  if (!owner) {
    return NextResponse.json(
      {
        message: "Sign in to view owner leads.",
      },
      { status: 401 },
    );
  }

  try {
    const leads = await fetchOwnerLeadsFromSupabase(owner.userId);

    return NextResponse.json({
      leads,
    });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "We couldn't load owner leads right now.",
      },
      { status: 500 },
    );
  }
}
