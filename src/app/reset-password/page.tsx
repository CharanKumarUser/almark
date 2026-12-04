import type { Metadata } from "next";
import { Suspense } from "react";
import Login from "@/src/views/Login";

export const metadata: Metadata = {
  title: "Reset Password | Allmark",
  description:
    "Complete your Allmark owner password reset and return to the dashboard sign-in flow.",
};

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <Login mode="reset" />
    </Suspense>
  );
}
