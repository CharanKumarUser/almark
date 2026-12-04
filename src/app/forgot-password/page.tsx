import type { Metadata } from "next";
import { Suspense } from "react";
import Login from "@/src/views/Login";

export const metadata: Metadata = {
  title: "Forgot Password | Allmark",
  description:
    "Request a secure Allmark owner password reset email through Supabase Auth.",
};

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={null}>
      <Login mode="forgot" />
    </Suspense>
  );
}
