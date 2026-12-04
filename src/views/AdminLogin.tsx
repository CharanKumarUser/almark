"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, LoaderCircle, LockKeyhole, Mail, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const adminPills = ["Role-based access", "Secure admin sessions", "Listing moderation"];

export default function AdminLogin() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "error" | "success";
    message: string;
  } | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    setFeedback(null);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ identifier, password }),
      });
      const payload = (await response.json().catch(() => null)) as
        | {
            admin?: {
              email?: unknown;
              role?: unknown;
            };
            message?: unknown;
          }
        | null;

      if (!response.ok) {
        throw new Error(
          typeof payload?.message === "string" && payload.message.trim().length > 0
            ? payload.message
            : "We couldn't sign in to the admin dashboard.",
        );
      }

      const roleLabel =
        typeof payload?.admin?.role === "string" ? payload.admin.role.toUpperCase() : "ADMIN";

      setFeedback({
        tone: "success",
        message: `${roleLabel} access granted. Opening dashboard...`,
      });
      window.location.assign("/admin");
    } catch (error) {
      setFeedback({
        tone: "error",
        message:
          error instanceof Error
            ? error.message
            : "We couldn't sign in to the admin dashboard.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="pb-24 pt-12 md:pt-16">
      <section className="container">
        <div className="mx-auto max-w-[620px]">
          <div className="relative overflow-hidden rounded-[2.2rem] border border-[#cfe4f1] bg-[linear-gradient(180deg,#f9fdff_0%,#ffffff_46%,#f1faf5_100%)] p-5 shadow-[0_28px_70px_rgba(86,128,165,0.14)] sm:p-6 md:p-8">
            <div className="absolute inset-x-0 top-0 h-1 bg-[linear-gradient(90deg,#4b86f6_0%,#35b35d_58%,#f5b21d_100%)]" />
            <div className="absolute -left-10 top-10 size-28 rounded-full bg-[#4b86f6]/10 blur-3xl" />
            <div className="absolute -right-6 bottom-8 size-24 rounded-full bg-[#35b35d]/10 blur-3xl" />

            <div className="relative">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#d8e8f3] bg-white/85 px-3.5 py-2 text-[0.72rem] font-bold uppercase tracking-[0.18em] text-[#4b86f6]">
                <ShieldCheck className="size-4 text-[#4b86f6]" />
                Admin Access
              </div>

              <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-start">
                <div className="inline-flex size-14 shrink-0 items-center justify-center rounded-[1.3rem] bg-[#edf6ff] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
                  <LockKeyhole className="size-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-[1.8rem] font-display font-semibold leading-tight text-[#1f395a] sm:text-[2rem] md:text-[2.35rem]">
                    Admin login
                  </h1>
                  <p className="mt-2 max-w-[30rem] text-sm leading-7 text-[#5d7894] md:text-[0.98rem]">
                    Sign in with your managed admin username or email to access the internal
                    moderation dashboard and the exact tabs assigned to your account.
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-2.5">
                {adminPills.map((item) => (
                  <div
                    key={item}
                    className="inline-flex items-center gap-2 rounded-full border border-[#d8e8f3] bg-white/82 px-3.5 py-2 text-xs font-semibold text-[#4f6d89]"
                  >
                    <Sparkles className="size-3.5 text-primary" />
                    {item}
                  </div>
                ))}
              </div>

              <div className="mt-8 rounded-[1.7rem] border border-[#d8e8f3] bg-white/90 p-4 shadow-[0_18px_40px_rgba(86,128,165,0.1)] sm:p-5 md:p-6">
                <div className="mb-5">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#6f88a3]">
                    Secure Sign In
                  </p>
                  <p className="mt-2 text-sm text-[#617d98]">
                    Use your managed admin username or email plus password.
                  </p>
                </div>

                {feedback ? (
                  <div
                    className={cn(
                      "mb-5 rounded-2xl px-4 py-3 text-sm",
                      feedback.tone === "success"
                        ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
                        : "border border-rose-200 bg-rose-50 text-rose-700",
                    )}
                  >
                    {feedback.message}
                  </div>
                ) : null}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <label htmlFor="admin-identifier" className="text-sm font-semibold text-[#1f395a]">
                      Email or username
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[#7b93ad]" />
                      <Input
                        id="admin-identifier"
                        type="text"
                        value={identifier}
                        onChange={(event) => {
                          setIdentifier(event.target.value);
                          if (feedback) {
                            setFeedback(null);
                          }
                        }}
                        className="h-12 rounded-2xl border-[#d8e8f3] bg-[#fbfdff] pl-11 pr-4 text-sm"
                        placeholder="admin@allmark.in or review-team"
                        autoComplete="username"
                        disabled={isSubmitting}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="admin-password"
                      className="text-sm font-semibold text-[#1f395a]"
                    >
                      Password
                    </label>
                    <Input
                      id="admin-password"
                      type="password"
                      value={password}
                      onChange={(event) => {
                        setPassword(event.target.value);
                        if (feedback) {
                          setFeedback(null);
                        }
                      }}
                      className="h-12 rounded-2xl border-[#d8e8f3] bg-[#fbfdff] px-4 text-sm"
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      disabled={isSubmitting}
                    />
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    disabled={isSubmitting || !identifier.trim() || !password.trim()}
                    className="h-12 w-full rounded-full border-0 bg-[linear-gradient(135deg,#4b86f6_0%,#35b35d_64%,#f5b21d_100%)] text-sm font-semibold text-white shadow-[0_16px_28px_-18px_rgba(75,135,246,0.58)] hover:brightness-[0.98]"
                  >
                    {isSubmitting ? (
                      <>
                        <LoaderCircle className="size-4 animate-spin" />
                        Unlocking dashboard...
                      </>
                    ) : (
                      <>
                        Sign in to admin
                        <ArrowRight className="size-4" />
                      </>
                    )}
                  </Button>
                </form>

                <div className="mt-4 rounded-[1.15rem] border border-[#e4eff7] bg-[#f8fbff] px-4 py-3 text-xs leading-6 text-[#6a849e]">
                  Managed admin accounts are the only admin sign-in path, and each account only
                  sees the dashboard tabs assigned to it.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
