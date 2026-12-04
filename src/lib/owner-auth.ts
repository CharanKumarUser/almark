import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";

export const OWNER_SESSION_COOKIE = "allmark_owner_session";

export interface OwnerAccess {
  userId: string;
  email: string;
  fullName: string | null;
}

interface OwnerSessionPayload extends OwnerAccess {
  issuedAt: string;
  expiresAt: string;
}

const OWNER_PERSISTENT_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;
const OWNER_EPHEMERAL_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24;

function getOwnerSessionSecret() {
  const secret =
    process.env.OWNER_SESSION_SECRET ??
    process.env.AUTH_SESSION_SECRET ??
    process.env.ADMIN_SESSION_SECRET ??
    process.env.ADMIN_SECRET;

  if (!secret) {
    throw new Error(
      "OWNER_SESSION_SECRET is missing. Add it to the root `.env.local` before using owner authentication.",
    );
  }

  return secret;
}

function signOwnerSessionPayload(payload: string) {
  return createHmac("sha256", getOwnerSessionSecret()).update(payload).digest("hex");
}

function safeCompare(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);

  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return timingSafeEqual(leftBuffer, rightBuffer);
}

function encodeSessionPayload(payload: OwnerSessionPayload) {
  return Buffer.from(JSON.stringify(payload)).toString("base64url");
}

function decodeSessionPayload(value: string) {
  try {
    const parsedValue = JSON.parse(Buffer.from(value, "base64url").toString("utf8")) as
      | Partial<OwnerSessionPayload>
      | null;

    if (!parsedValue) {
      return null;
    }

    if (
      typeof parsedValue.userId !== "string" ||
      parsedValue.userId.trim().length === 0 ||
      typeof parsedValue.email !== "string" ||
      parsedValue.email.trim().length === 0 ||
      typeof parsedValue.issuedAt !== "string" ||
      typeof parsedValue.expiresAt !== "string"
    ) {
      return null;
    }

    const expiresAt = new Date(parsedValue.expiresAt);

    if (Number.isNaN(expiresAt.getTime()) || expiresAt.getTime() <= Date.now()) {
      return null;
    }

    return {
      userId: parsedValue.userId,
      email: parsedValue.email,
      fullName: typeof parsedValue.fullName === "string" ? parsedValue.fullName : null,
      issuedAt: parsedValue.issuedAt,
      expiresAt: parsedValue.expiresAt,
    } satisfies OwnerSessionPayload;
  } catch {
    return null;
  }
}

function parseOwnerSessionValue(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  const separatorIndex = value.lastIndexOf(".");

  if (separatorIndex === -1) {
    return null;
  }

  const payload = value.slice(0, separatorIndex);
  const signature = value.slice(separatorIndex + 1);

  if (!payload || !signature) {
    return null;
  }

  if (!safeCompare(signature, signOwnerSessionPayload(payload))) {
    return null;
  }

  return decodeSessionPayload(payload);
}

function getOwnerAccessFromCookieValue(cookieValue: string | null | undefined) {
  const session = parseOwnerSessionValue(cookieValue);

  if (!session) {
    return null;
  }

  return {
    userId: session.userId,
    email: session.email,
    fullName: session.fullName,
  } satisfies OwnerAccess;
}

export function createOwnerSessionValue(
  access: OwnerAccess,
  options?: { rememberMe?: boolean },
) {
  const rememberMe = options?.rememberMe ?? true;
  const maxAgeSeconds = rememberMe
    ? OWNER_PERSISTENT_SESSION_MAX_AGE_SECONDS
    : OWNER_EPHEMERAL_SESSION_MAX_AGE_SECONDS;
  const issuedAt = new Date();
  const expiresAt = new Date(issuedAt.getTime() + maxAgeSeconds * 1000);
  const payload = encodeSessionPayload({
    ...access,
    issuedAt: issuedAt.toISOString(),
    expiresAt: expiresAt.toISOString(),
  });

  return `${payload}.${signOwnerSessionPayload(payload)}`;
}

export function getOwnerSessionCookieOptions(options?: { rememberMe?: boolean }) {
  const rememberMe = options?.rememberMe ?? true;
  return {
    httpOnly: true,
    sameSite: "strict" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    ...(rememberMe ? { maxAge: OWNER_PERSISTENT_SESSION_MAX_AGE_SECONDS } : {}),
  };
}

export async function getOwnerRequestAccess(request: NextRequest) {
  return getOwnerAccessFromCookieValue(request.cookies.get(OWNER_SESSION_COOKIE)?.value);
}

export async function requireOwnerPageAccess() {
  const cookieStore = await cookies();
  const access = getOwnerAccessFromCookieValue(cookieStore.get(OWNER_SESSION_COOKIE)?.value);

  if (!access) {
    redirect("/login");
  }

  return access;
}

export async function redirectAuthenticatedOwner() {
  const cookieStore = await cookies();
  const access = getOwnerAccessFromCookieValue(cookieStore.get(OWNER_SESSION_COOKIE)?.value);

  if (access) {
    redirect("/dashboard");
  }
}
