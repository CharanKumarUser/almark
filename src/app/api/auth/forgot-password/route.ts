import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseAuthClient } from "@/src/lib/supabase";
import { getAbsoluteUrl } from "@/src/lib/site";

export const runtime = "nodejs";

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json().catch(() => null)) as
      | {
          email?: unknown;
        }
      | null;
    const email = typeof payload?.email === "string" ? payload.email.trim().toLowerCase() : "";

    if (!isValidEmail(email)) {
      return NextResponse.json(
        {
          message: "Enter a valid email address.",
        },
        { status: 400 },
      );
    }

    const supabase = createSupabaseAuthClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: getAbsoluteUrl("/reset-password"),
    });

    if (error) {
      return NextResponse.json(
        {
          message: error.message,
        },
        { status: 400 },
      );
    }

    return NextResponse.json({
      success: true,
      message:
        "Password reset instructions have been sent if that email is registered with Allmark.",
    });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "We couldn't start the password reset flow right now.",
      },
      { status: 500 },
    );
  }
}
