import { NextResponse, type NextRequest } from "next/server";
import { requireOwnerApiAuth } from "../_utils";
import { fetchOwnerBusinessesFromSupabase } from "@/src/lib/supabase-businesses";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const auth = await requireOwnerApiAuth(request);

  if (auth.response) {
    return auth.response;
  }

  try {
    const businesses = await fetchOwnerBusinessesFromSupabase(auth.access.userId);
    return NextResponse.json({ businesses });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "We couldn't load your dashboard businesses right now.",
      },
      { status: 500 },
    );
  }
}
