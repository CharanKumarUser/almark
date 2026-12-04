"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { motion } from "motion/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useOwnerAuth } from "@/src/components/owner-auth";
import { createSupabaseBrowserAuthClient } from "@/src/lib/supabase";

export type AccountAccessMode = "login" | "signup" | "forgot" | "reset";

interface FeedbackState {
  type: "success" | "error";
  text: string;
}

interface AuthResponse {
  success?: boolean;
  needsEmailConfirmation?: boolean;
  message?: unknown;
}

interface LoginProps {
  mode?: AccountAccessMode;
}

interface AuthCopy {
  badge: string;
  title: string;
  description: string;
  helperLabel: string;
  helperTitle: string;
  helperDescription: string;
}

const authCopy: Record<AccountAccessMode, AuthCopy> = {
  login: {
    badge: "Owner Access",
    title: "Welcome back to your Allmark lead workspace.",
    description:
      "Sign in with your real Supabase account to manage listings, respond to customer intent, and keep your directory presence current.",
    helperLabel: "Production auth",
    helperTitle: "Professional owner login",
    helperDescription:
      "Persistent owner sessions, clean validation, and a dedicated dashboard separate from Allmark admin access.",
  },
  signup: {
    badge: "Create Account",
    title: "Launch a polished merchant account in a few clean steps.",
    description:
      "Create your Allmark owner profile, publish businesses with ownership attached, and unlock your dashboard from the same identity.",
    helperLabel: "Merchant onboarding",
    helperTitle: "Built for listing ownership",
    helperDescription:
      "New signed-in submissions connect directly to your dashboard without touching the admin moderation workflow.",
  },
  forgot: {
    badge: "Password Help",
    title: "Recover access without breaking your current Allmark setup.",
    description:
      "Send a secure reset email through Supabase Auth and finish the password update on an Allmark-branded reset screen.",
    helperLabel: "Reset flow",
    helperTitle: "Supabase recovery",
    helperDescription:
      "This flow keeps admin authentication separate and only affects the owner account used for listings and dashboard access.",
  },
  reset: {
    badge: "Reset Password",
    title: "Set a fresh password for your Allmark owner account.",
    description:
      "Use the secure recovery link from your email to finish resetting your password and return to the dashboard flow.",
    helperLabel: "Secure recovery",
    helperTitle: "Password update",
    helperDescription:
      "The recovery link must come from Supabase Auth. If it is expired, request a new reset email from the forgot password page.",
  },
};

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function validatePassword(password: string) {
  return password.trim().length >= 6;
}

function PasswordField({
  id,
  label,
  value,
  onChange,
  disabled,
  placeholder,
  autoComplete,
  visible,
  onToggleVisibility,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
  autoComplete?: string;
  visible: boolean;
  onToggleVisibility: () => void;
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm font-semibold text-foreground">
        {label}
      </label>
      <div className="relative">
        <Input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-12 rounded-2xl pr-12"
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
        />
        <button
          type="button"
          onClick={onToggleVisibility}
          className="absolute inset-y-0 right-3 inline-flex items-center justify-center text-muted-foreground transition hover:text-foreground"
          aria-label={visible ? "Hide password" : "Show password"}
          disabled={disabled}
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
    </div>
  );
}

function RememberMe({
  checked,
  onCheckedChange,
  disabled,
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <label className="inline-flex items-center gap-2 text-sm text-muted-foreground">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onCheckedChange(event.target.checked)}
        disabled={disabled}
        className="size-4 rounded border-input text-primary focus:ring-primary/30"
      />
      Remember me on this device
    </label>
  );
}

export default function Login({ mode }: LoginProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshSession } = useOwnerAuth();
  const resolvedMode = useMemo<AccountAccessMode>(() => {
    if (mode) {
      return mode;
    }

    const paramMode = searchParams.get("mode");
    return paramMode === "signup" ? "signup" : "login";
  }, [mode, searchParams]);

  const content = authCopy[resolvedMode];
  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
    rememberMe: true,
  });
  const [signupForm, setSignupForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    rememberMe: true,
  });
  const [forgotForm, setForgotForm] = useState({ email: "" });
  const [resetForm, setResetForm] = useState({ password: "", confirmPassword: "" });
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showSignupConfirmPassword, setShowSignupConfirmPassword] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [showResetConfirmPassword, setShowResetConfirmPassword] = useState(false);
  const [isRecoveryReady, setIsRecoveryReady] = useState(resolvedMode !== "reset");
  const [recoveryError, setRecoveryError] = useState<string | null>(null);

  useEffect(() => {
    setFeedback(null);
  }, [resolvedMode]);

  useEffect(() => {
    if (resolvedMode !== "reset") {
      setIsRecoveryReady(true);
      setRecoveryError(null);
      return;
    }

    let isMounted = true;
    const supabase = createSupabaseBrowserAuthClient({
      detectSessionInUrl: true,
      persistSession: false,
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!isMounted) {
        return;
      }

      if (event === "PASSWORD_RECOVERY" || Boolean(session?.user)) {
        setIsRecoveryReady(true);
        setRecoveryError(null);
      }
    });

    void supabase.auth.getSession().then(({ data, error }) => {
      if (!isMounted) {
        return;
      }

      if (error) {
        setRecoveryError(error.message);
        setIsRecoveryReady(false);
        return;
      }

      const hasRecoveryToken =
        window.location.hash.includes("access_token=") ||
        new URLSearchParams(window.location.search).has("code");

      if (data.session?.user) {
        setIsRecoveryReady(true);
        setRecoveryError(null);
      } else if (!hasRecoveryToken) {
        setIsRecoveryReady(false);
        setRecoveryError("This reset link is missing or has already expired.");
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [resolvedMode]);

  const handleLoginSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!isValidEmail(loginForm.email)) {
      setFeedback({ type: "error", text: "Enter a valid email address." });
      return;
    }

    if (!validatePassword(loginForm.password)) {
      setFeedback({ type: "error", text: "Password should be at least 6 characters." });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: loginForm.email.trim(),
          password: loginForm.password,
          rememberMe: loginForm.rememberMe,
        }),
      });
      const payload = (await response.json().catch(() => null)) as AuthResponse | null;

      if (!response.ok) {
        throw new Error(
          typeof payload?.message === "string" && payload.message.trim().length > 0
            ? payload.message
            : "We couldn't sign you in right now.",
        );
      }

      setFeedback({
        type: "success",
        text: "Signed in successfully. Opening your dashboard...",
      });
      setLoginForm({ email: "", password: "", rememberMe: loginForm.rememberMe });
      await refreshSession();
      router.replace("/dashboard");
      router.refresh();
    } catch (error) {
      setFeedback({
        type: "error",
        text:
          error instanceof Error ? error.message : "We couldn't sign you in right now.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignupSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!signupForm.firstName.trim() || !signupForm.lastName.trim()) {
      setFeedback({ type: "error", text: "First name and last name are required." });
      return;
    }

    if (!isValidEmail(signupForm.email)) {
      setFeedback({ type: "error", text: "Enter a valid email address." });
      return;
    }

    if (!validatePassword(signupForm.password)) {
      setFeedback({
        type: "error",
        text: "Choose a password with at least 6 characters.",
      });
      return;
    }

    if (signupForm.password !== signupForm.confirmPassword) {
      setFeedback({ type: "error", text: "Password confirmation does not match." });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          firstName: signupForm.firstName.trim(),
          lastName: signupForm.lastName.trim(),
          email: signupForm.email.trim(),
          password: signupForm.password,
          rememberMe: signupForm.rememberMe,
        }),
      });
      const payload = (await response.json().catch(() => null)) as AuthResponse | null;

      if (!response.ok) {
        throw new Error(
          typeof payload?.message === "string" && payload.message.trim().length > 0
            ? payload.message
            : "We couldn't create your account right now.",
        );
      }

      if (payload?.needsEmailConfirmation) {
        setFeedback({
          type: "success",
          text:
            typeof payload.message === "string" && payload.message.trim().length > 0
              ? payload.message
              : "Account created. Check your email before signing in if confirmation is enabled.",
        });
        setSignupForm({
          firstName: "",
          lastName: "",
          email: "",
          password: "",
          confirmPassword: "",
          rememberMe: signupForm.rememberMe,
        });
        router.replace("/login");
        return;
      }

      setFeedback({
        type: "success",
        text: "Account created successfully. Opening your dashboard...",
      });
      setSignupForm({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        confirmPassword: "",
        rememberMe: signupForm.rememberMe,
      });
      await refreshSession();
      router.replace("/dashboard");
      router.refresh();
    } catch (error) {
      setFeedback({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "We couldn't create your account right now.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!isValidEmail(forgotForm.email)) {
      setFeedback({ type: "error", text: "Enter a valid email address." });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: forgotForm.email.trim(),
        }),
      });
      const payload = (await response.json().catch(() => null)) as AuthResponse | null;

      if (!response.ok) {
        throw new Error(
          typeof payload?.message === "string" && payload.message.trim().length > 0
            ? payload.message
            : "We couldn't start password recovery right now.",
        );
      }

      setFeedback({
        type: "success",
        text:
          typeof payload?.message === "string"
            ? payload.message
            : "Password reset instructions have been sent.",
      });
      setForgotForm({ email: "" });
    } catch (error) {
      setFeedback({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "We couldn't start password recovery right now.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!validatePassword(resetForm.password)) {
      setFeedback({
        type: "error",
        text: "Choose a password with at least 6 characters.",
      });
      return;
    }

    if (resetForm.password !== resetForm.confirmPassword) {
      setFeedback({ type: "error", text: "Password confirmation does not match." });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    try {
      const supabase = createSupabaseBrowserAuthClient({
        detectSessionInUrl: true,
        persistSession: false,
      });
      const { error } = await supabase.auth.updateUser({
        password: resetForm.password,
      });

      if (error) {
        throw error;
      }

      setFeedback({
        type: "success",
        text: "Password updated successfully. Redirecting you to sign in...",
      });
      setResetForm({ password: "", confirmPassword: "" });
      window.setTimeout(() => {
        router.replace("/login");
        router.refresh();
      }, 1200);
    } catch (error) {
      setFeedback({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "We couldn't reset your password right now.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const heroCards = [
    {
      icon: Mail,
      title: resolvedMode === "forgot" ? "Reset by email" : "Real email auth",
      description:
        resolvedMode === "forgot"
          ? "Use the same account email you use for listings and the owner dashboard."
          : "All owner sign-in and signup is powered by Supabase email/password authentication.",
    },
    {
      icon: ShieldCheck,
      title: "Admin kept separate",
      description:
        "Owner authentication never changes the Allmark admin login flow or admin redirect behavior.",
    },
    {
      icon: KeyRound,
      title: resolvedMode === "reset" ? "Secure recovery" : "Persistent session",
      description:
        resolvedMode === "reset"
          ? "Finish the password update from the secure recovery link sent by Supabase Auth."
          : "Remember me keeps your owner dashboard available across return visits.",
    },
  ];

  return (
    <div className="min-h-screen px-4 py-20 sm:py-24">
      <div className="container">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition hover:text-foreground"
        >
          <ChevronLeft className="size-4" />
          Back to home
        </Link>

        <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-secondary px-4 py-2 text-xs font-bold uppercase tracking-[0.24em] text-muted-foreground">
              <Sparkles className="size-4 text-primary" />
              {content.badge}
            </span>
            <h1 className="text-3xl font-display font-semibold tracking-tight sm:text-4xl md:text-5xl">
              {content.title}
            </h1>
            <p className="max-w-xl text-sm leading-7 text-muted-foreground md:text-base md:leading-8">
              {content.description}
            </p>

            <div className="rounded-[1.7rem] border border-border/60 bg-card/80 p-5 shadow-[0_20px_50px_-30px_rgba(15,23,42,0.2)]">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-primary">
                {content.helperLabel}
              </p>
              <h2 className="mt-3 text-xl font-display font-semibold text-foreground">
                {content.helperTitle}
              </h2>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">
                {content.helperDescription}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {heroCards.map((card) => (
                <div key={card.title} className="rounded-[1.6rem] border border-border/60 bg-card/80 p-5">
                  <card.icon className="mb-4 size-5 text-primary" />
                  <p className="text-sm font-semibold text-foreground">{card.title}</p>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">
                    {card.description}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="rounded-[2rem] border border-border/60 bg-card/85 py-0 shadow-[0_24px_70px_-30px_rgba(15,23,42,0.45)]">
              <CardContent className="p-5 sm:p-6 md:p-8">
                <div className="grid h-11 w-full grid-cols-2 rounded-2xl bg-secondary/70 p-1 sm:h-12">
                  <Link
                    href="/login"
                    className={`inline-flex items-center justify-center rounded-xl text-sm font-semibold transition ${
                      resolvedMode === "login"
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground"
                    }`}
                  >
                    Log in
                  </Link>
                  <Link
                    href="/signup"
                    className={`inline-flex items-center justify-center rounded-xl text-sm font-semibold transition ${
                      resolvedMode === "signup"
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground"
                    }`}
                  >
                    Create account
                  </Link>
                </div>

                {feedback && (
                  <div
                    className={`mt-5 rounded-2xl px-4 py-3 text-sm ${
                      feedback.type === "success"
                        ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
                        : "border border-rose-200 bg-rose-50 text-rose-700"
                    }`}
                  >
                    {feedback.text}
                  </div>
                )}

                {resolvedMode === "login" ? (
                  <div className="mt-6">
                    <form onSubmit={handleLoginSubmit} className="space-y-5">
                      <div className="space-y-2">
                        <label htmlFor="owner-email" className="text-sm font-semibold">
                          Email
                        </label>
                        <Input
                          id="owner-email"
                          type="email"
                          value={loginForm.email}
                          onChange={(event) =>
                            setLoginForm((current) => ({
                              ...current,
                              email: event.target.value,
                            }))
                          }
                          className="h-12 rounded-2xl"
                          placeholder="you@example.com"
                          autoComplete="email"
                          disabled={isSubmitting}
                        />
                      </div>

                      <PasswordField
                        id="owner-password"
                        label="Password"
                        value={loginForm.password}
                        onChange={(value) =>
                          setLoginForm((current) => ({ ...current, password: value }))
                        }
                        placeholder="Enter your password"
                        autoComplete="current-password"
                        disabled={isSubmitting}
                        visible={showLoginPassword}
                        onToggleVisibility={() => setShowLoginPassword((current) => !current)}
                      />

                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <RememberMe
                          checked={loginForm.rememberMe}
                          onCheckedChange={(rememberMe) =>
                            setLoginForm((current) => ({ ...current, rememberMe }))
                          }
                          disabled={isSubmitting}
                        />
                        <Link
                          href="/forgot-password"
                          className="text-sm font-semibold text-primary transition hover:underline"
                        >
                          Forgot password?
                        </Link>
                      </div>

                      <Button
                        type="submit"
                        size="lg"
                        disabled={isSubmitting}
                        className="h-12 w-full rounded-full text-sm font-semibold"
                      >
                        {isSubmitting ? (
                          <>
                            <LoaderCircle className="size-4 animate-spin" />
                            Signing in...
                          </>
                        ) : (
                          <>
                            Sign in
                            <ArrowRight className="size-4" />
                          </>
                        )}
                      </Button>
                    </form>
                  </div>
                ) : null}

                {resolvedMode === "signup" ? (
                  <div className="mt-6">
                    <form onSubmit={handleSignupSubmit} className="space-y-5">
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                          <label htmlFor="owner-first-name" className="text-sm font-semibold">
                            First name
                          </label>
                          <Input
                            id="owner-first-name"
                            value={signupForm.firstName}
                            onChange={(event) =>
                              setSignupForm((current) => ({
                                ...current,
                                firstName: event.target.value,
                              }))
                            }
                            className="h-12 rounded-2xl"
                            placeholder="Aarav"
                            autoComplete="given-name"
                            disabled={isSubmitting}
                          />
                        </div>
                        <div className="space-y-2">
                          <label htmlFor="owner-last-name" className="text-sm font-semibold">
                            Last name
                          </label>
                          <Input
                            id="owner-last-name"
                            value={signupForm.lastName}
                            onChange={(event) =>
                              setSignupForm((current) => ({
                                ...current,
                                lastName: event.target.value,
                              }))
                            }
                            className="h-12 rounded-2xl"
                            placeholder="Shah"
                            autoComplete="family-name"
                            disabled={isSubmitting}
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label htmlFor="owner-signup-email" className="text-sm font-semibold">
                          Email
                        </label>
                        <Input
                          id="owner-signup-email"
                          type="email"
                          value={signupForm.email}
                          onChange={(event) =>
                            setSignupForm((current) => ({
                              ...current,
                              email: event.target.value,
                            }))
                          }
                          className="h-12 rounded-2xl"
                          placeholder="founder@allmark.in"
                          autoComplete="email"
                          disabled={isSubmitting}
                        />
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <PasswordField
                          id="owner-signup-password"
                          label="Password"
                          value={signupForm.password}
                          onChange={(value) =>
                            setSignupForm((current) => ({ ...current, password: value }))
                          }
                          placeholder="Create a password"
                          autoComplete="new-password"
                          disabled={isSubmitting}
                          visible={showSignupPassword}
                          onToggleVisibility={() => setShowSignupPassword((current) => !current)}
                        />
                        <PasswordField
                          id="owner-signup-confirm-password"
                          label="Confirm password"
                          value={signupForm.confirmPassword}
                          onChange={(value) =>
                            setSignupForm((current) => ({
                              ...current,
                              confirmPassword: value,
                            }))
                          }
                          placeholder="Repeat your password"
                          autoComplete="new-password"
                          disabled={isSubmitting}
                          visible={showSignupConfirmPassword}
                          onToggleVisibility={() =>
                            setShowSignupConfirmPassword((current) => !current)
                          }
                        />
                      </div>

                      <RememberMe
                        checked={signupForm.rememberMe}
                        onCheckedChange={(rememberMe) =>
                          setSignupForm((current) => ({ ...current, rememberMe }))
                        }
                        disabled={isSubmitting}
                      />

                      <Button
                        type="submit"
                        size="lg"
                        disabled={isSubmitting}
                        className="h-12 w-full rounded-full text-sm font-semibold"
                      >
                        {isSubmitting ? (
                          <>
                            <LoaderCircle className="size-4 animate-spin" />
                            Creating account...
                          </>
                        ) : (
                          <>
                            Create account
                            <ArrowRight className="size-4" />
                          </>
                        )}
                      </Button>
                    </form>
                  </div>
                ) : null}

                {resolvedMode === "forgot" ? (
                  <div className="mt-6">
                    <form onSubmit={handleForgotSubmit} className="space-y-5">
                      <div className="space-y-2">
                        <label htmlFor="forgot-email" className="text-sm font-semibold">
                          Email
                        </label>
                        <Input
                          id="forgot-email"
                          type="email"
                          value={forgotForm.email}
                          onChange={(event) =>
                            setForgotForm({
                              email: event.target.value,
                            })
                          }
                          className="h-12 rounded-2xl"
                          placeholder="you@example.com"
                          autoComplete="email"
                          disabled={isSubmitting}
                        />
                      </div>

                      <Button
                        type="submit"
                        size="lg"
                        disabled={isSubmitting}
                        className="h-12 w-full rounded-full text-sm font-semibold"
                      >
                        {isSubmitting ? (
                          <>
                            <LoaderCircle className="size-4 animate-spin" />
                            Sending reset email...
                          </>
                        ) : (
                          <>
                            Send reset link
                            <ArrowRight className="size-4" />
                          </>
                        )}
                      </Button>
                    </form>
                  </div>
                ) : null}

                {resolvedMode === "reset" ? (
                  <div className="mt-6">
                    {!isRecoveryReady ? (
                      <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-4 text-sm text-amber-800">
                        {recoveryError ??
                          "Preparing your secure password recovery session. Open the link directly from your email if this takes too long."}
                      </div>
                    ) : (
                      <form onSubmit={handleResetSubmit} className="space-y-5">
                        <PasswordField
                          id="reset-password"
                          label="New password"
                          value={resetForm.password}
                          onChange={(value) =>
                            setResetForm((current) => ({ ...current, password: value }))
                          }
                          placeholder="Choose a new password"
                          autoComplete="new-password"
                          disabled={isSubmitting}
                          visible={showResetPassword}
                          onToggleVisibility={() => setShowResetPassword((current) => !current)}
                        />
                        <PasswordField
                          id="reset-confirm-password"
                          label="Confirm new password"
                          value={resetForm.confirmPassword}
                          onChange={(value) =>
                            setResetForm((current) => ({
                              ...current,
                              confirmPassword: value,
                            }))
                          }
                          placeholder="Repeat your new password"
                          autoComplete="new-password"
                          disabled={isSubmitting}
                          visible={showResetConfirmPassword}
                          onToggleVisibility={() =>
                            setShowResetConfirmPassword((current) => !current)
                          }
                        />

                        <Button
                          type="submit"
                          size="lg"
                          disabled={isSubmitting}
                          className="h-12 w-full rounded-full text-sm font-semibold"
                        >
                          {isSubmitting ? (
                            <>
                              <LoaderCircle className="size-4 animate-spin" />
                              Updating password...
                            </>
                          ) : (
                            <>
                              Update password
                              <CheckCircle2 className="size-4" />
                            </>
                          )}
                        </Button>
                      </form>
                    )}
                  </div>
                ) : null}

                <p className="mt-6 text-center text-sm text-muted-foreground">
                  {resolvedMode === "login" ? (
                    <>
                      Need merchant onboarding instead?{" "}
                      <Link href="/add-business" className="font-semibold text-primary hover:underline">
                        List your business
                      </Link>
                    </>
                  ) : resolvedMode === "signup" ? (
                    <>
                      Already have an account?{" "}
                      <Link href="/login" className="font-semibold text-primary hover:underline">
                        Sign in
                      </Link>
                    </>
                  ) : resolvedMode === "forgot" ? (
                    <>
                      Remembered your password?{" "}
                      <Link href="/login" className="font-semibold text-primary hover:underline">
                        Back to login
                      </Link>
                    </>
                  ) : (
                    <>
                      Need a fresh recovery email?{" "}
                      <Link href="/forgot-password" className="font-semibold text-primary hover:underline">
                        Request another link
                      </Link>
                    </>
                  )}
                </p>

                {resolvedMode !== "forgot" && resolvedMode !== "reset" ? (
                  <p className="mt-2 text-center text-xs leading-6 text-muted-foreground">
                    Admin users should continue using{" "}
                    <Link href="/admin/login" className="font-semibold text-primary hover:underline">
                      /admin/login
                    </Link>
                    .
                  </p>
                ) : null}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
