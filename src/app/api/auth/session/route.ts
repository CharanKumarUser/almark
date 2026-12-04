import { NextResponse, type NextRequest } from "next/server";
import { getOwnerRequestAccess } from "@/src/lib/owner-auth";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const access = await getOwnerRequestAccess(request);

    if (!access) {
      return NextResponse.json({
        user: null,
      });
    }

    return NextResponse.json({
      user: access,
    });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "We couldn't load the owner session right now.",
      },
      { status: 500 },
    );
  }
}
