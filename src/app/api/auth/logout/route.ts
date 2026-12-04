import { NextResponse } from "next/server";
import {
  OWNER_SESSION_COOKIE,
  getOwnerSessionCookieOptions,
} from "@/src/lib/owner-auth";

export const runtime = "nodejs";

export async function POST() {
  const response = NextResponse.json({ success: true });
  response.cookies.set(OWNER_SESSION_COOKIE, "", {
    ...getOwnerSessionCookieOptions(),
    maxAge: 0,
  });
  return response;
}
