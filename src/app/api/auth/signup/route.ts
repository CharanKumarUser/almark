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

async function createConfirmedOwner({
  email,
  password,
  firstName,
  lastName,
  fullName,
}: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  fullName: string;
}) {
  try {
    const adminSupabase = getSupabaseServiceRoleClient();
    const { data, error } = await adminSupabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        first_name: firstName,
        last_name: lastName,
        full_name: fullName,
      },
    });

    if (error) {
      return { user: null, error };
    }

    return { user: data.user, error: null };
  } catch (error) {
    return {
      user: null,
      error: error instanceof Error ? error : new Error("Owner account creation failed."),
    };
  }
}

export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json().catch(() => null)) as
      | {
          firstName?: unknown;
          lastName?: unknown;
          email?: unknown;
          password?: unknown;
          rememberMe?: unknown;
        }
      | null;

    const firstName =
      typeof payload?.firstName === "string" ? payload.firstName.trim() : "";
    const lastName = typeof payload?.lastName === "string" ? payload.lastName.trim() : "";
    const email = typeof payload?.email === "string" ? payload.email.trim().toLowerCase() : "";
    const password = typeof payload?.password === "string" ? payload.password : "";
    const rememberMe = payload?.rememberMe !== false;
    const fullName = [firstName, lastName].filter(Boolean).join(" ").trim();

    if (!firstName || !lastName || !email || !password) {
      return NextResponse.json(
        {
          message: "First name, last name, email, and password are required.",
        },
        { status: 400 },
      );
    }

    const supabase = createSupabaseAuthClient();
    const confirmedOwnerResult = await createConfirmedOwner({
      email,
      password,
      firstName,
      lastName,
      fullName,
    });
    let activeUser = confirmedOwnerResult.user;
    let activeFullName =
      typeof activeUser?.user_metadata?.full_name === "string"
        ? activeUser.user_metadata.full_name
        : fullName;

    if (!activeUser) {
      if (
        confirmedOwnerResult.error?.message.toLowerCase().includes("already") ||
        confirmedOwnerResult.error?.message.toLowerCase().includes("registered")
      ) {
        return NextResponse.json(
          {
            message:
              "An account already exists for this email. Use Log in, or reset the password if needed.",
          },
          { status: 409 },
        );
      }

      const signUpResult = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            first_name: firstName,
            last_name: lastName,
            full_name: fullName,
          },
        },
      });

      if (signUpResult.error) {
        return NextResponse.json(
          {
            message: signUpResult.error.message,
          },
          { status: 400 },
        );
      }

      if (signUpResult.data.session?.user) {
        activeUser = signUpResult.data.session.user;
        activeFullName =
          typeof signUpResult.data.session.user.user_metadata?.full_name === "string"
            ? signUpResult.data.session.user.user_metadata.full_name
            : fullName;
      } else {
        const signInResult = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (!signInResult.error && signInResult.data.user) {
          activeUser = signInResult.data.user;
          activeFullName =
            typeof signInResult.data.user.user_metadata?.full_name === "string"
              ? signInResult.data.user.user_metadata.full_name
              : fullName;
        }
      }
    }

    if (!activeUser) {
      return NextResponse.json(
        {
          success: true,
          needsEmailConfirmation: true,
          message:
            "Account created. If email confirmation is enabled in Supabase Auth, confirm the inbox message before signing in.",
        },
        { status: 201 },
      );
    }

    const owner = buildOwnerAccess({
      userId: activeUser.id,
      email: activeUser.email ?? email,
      fullName: activeFullName,
    });

    const response = NextResponse.json({
      success: true,
      user: owner,
      needsEmailConfirmation: false,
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
            : "We couldn't create your account right now. Please try again.",
      },
      { status: 500 },
    );
  }
}
