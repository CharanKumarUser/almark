import type { Metadata } from "next";
import { Suspense } from "react";
import Login from "@/src/views/Login";
import { redirectAuthenticatedOwner } from "@/src/lib/owner-auth";

export const metadata: Metadata = {
  title: "Account Access | Allmark",
  description:
    "Sign in or create an account for the Allmark local discovery experience.",
};

export default async function LoginPage() {
  await redirectAuthenticatedOwner();

  return (
    <Suspense fallback={null}>
      <Login />
    </Suspense>
  );
}

