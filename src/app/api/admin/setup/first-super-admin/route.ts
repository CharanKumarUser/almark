import { NextResponse, type NextRequest } from "next/server";
import { createFirstCrmSuperAdmin } from "@/src/lib/crm-employees";

export const runtime = "nodejs";

function getAdminSetupSecret() {
  const secret = process.env.ADMIN_SETUP_SECRET?.trim();

  if (!secret) {
    throw new Error(
      "ADMIN_SETUP_SECRET is missing. Add it to `.env.local` before running the first super admin setup route.",
    );
  }

  return secret;
}

export async function POST(request: NextRequest) {
  try {
    const setupSecret =
      request.headers.get("x-admin-setup-secret") ??
      request.nextUrl.searchParams.get("setupSecret") ??
      "";

    if (setupSecret !== getAdminSetupSecret()) {
      return NextResponse.json(
        {
          message: "Invalid admin setup secret.",
        },
        { status: 401 },
      );
    }

    const admin = await createFirstCrmSuperAdmin();

    return NextResponse.json({
      success: true,
      admin: {
        id: admin.id,
        username: admin.employeeId,
        email: admin.email,
        displayName: admin.name,
        role: admin.role,
      },
      credentials: {
        username: "admin",
        email: "admin@gmail.com",
        password: "admin123",
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "We couldn't create the first CRM super admin right now.",
      },
      { status: 400 },
    );
  }
}

