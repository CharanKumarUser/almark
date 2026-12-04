import { NextResponse, type NextRequest } from "next/server";
import {
  OWNER_SESSION_COOKIE,
  createOwnerSessionValue,
  getOwnerSessionCookieOptions,
  type OwnerAccess,
} from "@/src/lib/owner-auth";
import { createSupabaseAuthClient, getSupabaseServiceRoleClient } from "@/src/lib/supabase";

export const runtime = "nodejs";

function buildOwnerAccess({
  userId,
  email,
  fullName,
}: {
  userId: string;
  email: string;
  fullName?: string | null;
}) {
  return {
    userId,
    email,
    fullName: fullName?.trim() || null,
  } satisfies OwnerAccess;
}

function isEmailConfirmationError(error: { message?: string } | null | undefined) {
  return error?.message?.toLowerCase().includes("email not confirmed") ?? false;
}

async function confirmOwnerEmail(email: string) {
  const adminSupabase = getSupabaseServiceRoleClient();

  for (let page = 1; page <= 10; page += 1) {
    const { data, error } = await adminSupabase.auth.admin.listUsers({
      page,
      perPage: 100,
    });

    if (error) {
      throw error;
    }

    const user = data.users.find(
      (candidate) => candidate.email?.trim().toLowerCase() === email,
    );

    if (user) {
      const { error: updateError } = await adminSupabase.auth.admin.updateUserById(user.id, {
        email_confirm: true,
      });

      if (updateError) {
        throw updateError;
      }

      return true;
    }

    if (data.users.length < 100) {
      break;
    }
  }

  return false;
}

export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json().catch(() => null)) as
      | {
          email?: unknown;
          password?: unknown;
          rememberMe?: unknown;
        }
      | null;
    const email = typeof payload?.email === "string" ? payload.email.trim().toLowerCase() : "";
    const password = typeof payload?.password === "string" ? payload.password : "";
    const rememberMe = payload?.rememberMe !== false;

    if (!email || !password) {
      return NextResponse.json(
        {
          message: "Email and password are required.",
        },
        { status: 400 },
      );
    }

    const supabase = createSupabaseAuthClient();
    let { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (isEmailConfirmationError(error)) {
      const wasConfirmed = await confirmOwnerEmail(email);

      if (wasConfirmed) {
        const retryResult = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        data = retryResult.data;
        error = retryResult.error;
      }
    }

    if (error || !data.user) {
      return NextResponse.json(
        {
          message: isEmailConfirmationError(error)
            ? "Your email is not confirmed yet. Please confirm your email or try again in a moment."
            : "Invalid email or password.",
        },
        { status: 401 },
      );
    }

    const owner = buildOwnerAccess({
      userId: data.user.id,
      email: data.user.email ?? email,
      fullName:
        typeof data.user.user_metadata?.full_name === "string"
          ? data.user.user_metadata.full_name
          : null,
    });

    const response = NextResponse.json({
      success: true,
      user: owner,
    });
    response.cookies.set(
      OWNER_SESSION_COOKIE,
      createOwnerSessionValue(owner, { rememberMe }),
      getOwnerSessionCookieOptions({ rememberMe }),
    );

    return response;
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "We couldn't sign you in right now. Please try again.",
      },
      { status: 500 },
    );
  }
}
