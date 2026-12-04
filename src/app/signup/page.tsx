import type { Metadata } from "next";
import { Suspense } from "react";
import Login from "@/src/views/Login";
import { redirectAuthenticatedOwner } from "@/src/lib/owner-auth";

export const metadata: Metadata = {
  title: "Create Account | Allmark",
  description:
    "Create an Allmark owner account to publish businesses, manage listings, and capture leads from your dashboard.",
};

export default async function SignupPage() {
  await redirectAuthenticatedOwner();

  return (
    <Suspense fallback={null}>
      <Login mode="signup" />
    </Suspense>
  );
}
