"use client";

import { useMemo, useState, type ReactNode } from "react";
import {
  LoaderCircle,
  MessageCircle,
  Phone,
  Quote,
  Send,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { buildWhatsAppLink } from "@/src/lib/businesses";

type LeadIntent =
  | "enquiry"
  | "get_quote"
  | "request_callback"
  | "whatsapp_lead"
  | "whatsapp_click"
  | "call_click";

interface LeadActionButtonProps {
  businessId: number;
  businessName: string;
  businessState?: string;
  href: string;
  leadType: "whatsapp_click" | "call_click";
  ariaLabel: string;
  children: ReactNode;
  className?: string;
  target?: "_blank";
  rel?: string;
}

interface LeadCaptureCardProps {
  businessId: number;
  businessName: string;
  businessState?: string;
  businessCity?: string;
  businessCategory?: string;
  businessPhone?: string;
}

interface LeadModalButtonProps {
  businessId: number;
  businessName: string;
  businessState?: string;
  businessCity?: string;
  businessCategory?: string;
  leadType: "enquiry" | "get_quote" | "request_callback" | "whatsapp_lead";
  label: string;
  className?: string;
  variant?: "default" | "outline" | "ghost";
  leadSource?: string;
  afterSubmitHref?: string;
  afterSubmitTarget?: "_blank";
}

async function submitLead(payload: {
  businessId: number;
  leadType: LeadIntent;
  name?: string;
  phone?: string;
  email?: string;
  city?: string;
  state?: string;
  category?: string;
  message?: string;
  leadSource?: string;
}) {
  const response = await fetch("/api/leads", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { message?: string } | null;
    throw new Error(body?.message || "We couldn't save this lead right now.");
  }

  return response.json().catch(() => null);
}

function validateLeadForm(form: {
  name: string;
  phone: string;
  city: string;
  category: string;
}) {
  if (!form.name.trim() || !form.phone.trim() || !form.city.trim() || !form.category.trim()) {
    return "Name, phone, city, and category are required before sending a lead.";
  }

  return null;
}

function getLeadIntentTitle(leadType: LeadModalButtonProps["leadType"]) {
  switch (leadType) {
    case "get_quote":
      return "Get a quote";
    case "request_callback":
      return "Request a callback";
    case "whatsapp_lead":
      return "Continue on WhatsApp";
    case "enquiry":
    default:
      return "Send an enquiry";
  }
}

function getLeadIntentButtonLabel(leadType: LeadModalButtonProps["leadType"]) {
  switch (leadType) {
    case "get_quote":
      return "Send quote request";
    case "request_callback":
      return "Request callback";
    case "whatsapp_lead":
      return "Continue to WhatsApp";
    case "enquiry":
    default:
      return "Send enquiry";
  }
}

function getLeadIntentIcon(leadType: LeadModalButtonProps["leadType"]) {
  switch (leadType) {
    case "get_quote":
      return Quote;
    case "request_callback":
      return Phone;
    case "whatsapp_lead":
      return MessageCircle;
    case "enquiry":
    default:
      return Send;
  }
}

export function LeadActionButton({
  businessId,
  businessName,
  businessState,
  href,
  leadType,
  ariaLabel,
  children,
  className,
  target,
  rel,
}: LeadActionButtonProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleClick = async () => {
    setIsSubmitting(true);

    try {
      await submitLead({
        businessId,
        leadType,
        state: businessState,
        leadSource: "business_action",
        message:
          leadType === "call_click"
            ? `Call initiated for ${businessName}`
            : `WhatsApp opened for ${businessName}`,
      });
    } catch (error) {
      console.error("[lead-action] failed to track lead action", error);
    } finally {
      setIsSubmitting(false);

      if (target === "_blank") {
        window.open(href, "_blank", "noopener,noreferrer");
        return;
      }

      window.location.href = href;
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isSubmitting}
      className={className}
      aria-label={ariaLabel}
      data-rel={rel}
    >
      {isSubmitting ? <LoaderCircle className="size-4 animate-spin" /> : null}
      {children}
    </button>
  );
}

export function LeadIntentModalButton({
  businessId,
  businessName,
  businessState = "",
  businessCity = "",
  businessCategory = "",
  leadType,
  label,
  className,
  variant = "default",
  leadSource = "business_listing",
  afterSubmitHref,
  afterSubmitTarget,
}: LeadModalButtonProps) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    city: businessCity,
    category: businessCategory,
    message: "",
  });

  const IntentIcon = useMemo(() => getLeadIntentIcon(leadType), [leadType]);

  const handleSubmit = async () => {
    const validationError = validateLeadForm(form);

    if (validationError) {
      setFeedback({ tone: "error", message: validationError });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    try {
      await submitLead({
        businessId,
        leadType,
        name: form.name,
        phone: form.phone,
        email: form.email,
        city: form.city,
        state: businessState,
        category: form.category,
        message: form.message,
        leadSource,
      });

      setFeedback({
        tone: "success",
        message:
          leadType === "request_callback"
            ? "Callback request sent successfully."
            : leadType === "get_quote"
              ? "Quote request sent successfully."
              : leadType === "whatsapp_lead"
                ? "Lead saved. Opening WhatsApp..."
                : "Enquiry sent successfully.",
      });

      if (afterSubmitHref) {
        window.setTimeout(() => {
          if (afterSubmitTarget === "_blank") {
            window.open(afterSubmitHref, "_blank", "noopener,noreferrer");
          } else {
            window.location.href = afterSubmitHref;
          }
        }, 500);
      }

      window.setTimeout(() => {
        setOpen(false);
        setForm({
          name: "",
          phone: "",
          email: "",
          city: businessCity,
          category: businessCategory,
          message: "",
        });
      }, 900);
    } catch (error) {
      setFeedback({
        tone: "error",
        message:
          error instanceof Error
            ? error.message
            : "We couldn't send this lead right now. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setFeedback(null);
          setOpen(true);
        }}
        className={cn(
          buttonVariants({ variant, size: "lg" }),
          "rounded-full",
          className,
        )}
      >
        <IntentIcon className="size-4" />
        {label}
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl rounded-[1.8rem] border border-[#d9e8f3] bg-white p-0 shadow-[0_26px_70px_-40px_rgba(47,92,138,0.35)]">
          <div className="rounded-[1.8rem] bg-[linear-gradient(180deg,#ffffff_0%,#f8fbff_100%)] p-5 sm:p-6">
            <DialogHeader>
              <DialogTitle className="text-2xl font-display text-[#173456]">
                {getLeadIntentTitle(leadType)}
              </DialogTitle>
              <DialogDescription className="text-sm leading-7 text-[#607fa1]">
                Share a few quick details and we will connect your request to{" "}
                <span className="font-semibold text-[#173456]">{businessName}</span>.
              </DialogDescription>
            </DialogHeader>

            {feedback ? (
              <div
                className={cn(
                  "mt-5 rounded-2xl px-4 py-3 text-sm",
                  feedback.tone === "success"
                    ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border border-rose-200 bg-rose-50 text-rose-700",
                )}
              >
                {feedback.message}
              </div>
            ) : null}

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-[#173456]">Name</label>
                <Input
                  value={form.name}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, name: event.target.value }))
                  }
                  className="h-12 rounded-2xl"
                  placeholder="Your name"
                  disabled={isSubmitting}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-[#173456]">Phone</label>
                <Input
                  value={form.phone}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, phone: event.target.value }))
                  }
                  className="h-12 rounded-2xl"
                  placeholder="Phone number"
                  disabled={isSubmitting}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-[#173456]">Email</label>
                <Input
                  value={form.email}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, email: event.target.value }))
                  }
                  className="h-12 rounded-2xl"
                  placeholder="Email (optional)"
                  disabled={isSubmitting}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-[#173456]">City</label>
                <Input
                  value={form.city}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, city: event.target.value }))
                  }
                  className="h-12 rounded-2xl"
                  placeholder="City"
                  disabled={isSubmitting}
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-semibold text-[#173456]">Category</label>
                <Input
                  value={form.category}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, category: event.target.value }))
                  }
                  className="h-12 rounded-2xl"
                  placeholder="Category"
                  disabled={isSubmitting}
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-semibold text-[#173456]">
                  Requirement or message
                </label>
                <textarea
                  value={form.message}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, message: event.target.value }))
                  }
                  rows={4}
                  className="w-full rounded-2xl border border-input bg-background px-4 py-3 text-sm outline-none transition focus:border-ring focus:ring-4 focus:ring-ring/30"
                  placeholder="Tell the business what you need"
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                onClick={() => setOpen(false)}
                disabled={isSubmitting}
              >
                Close
              </Button>
              <Button
                type="button"
                onClick={() => void handleSubmit()}
                disabled={isSubmitting}
                className="rounded-full border-0 bg-[linear-gradient(135deg,#4b86f6_0%,#35b35d_64%,#f5b21d_100%)] text-white shadow-[0_16px_28px_-18px_rgba(75,135,246,0.58)] hover:brightness-[0.98]"
              >
                {isSubmitting ? (
                  <>
                    <LoaderCircle className="size-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <IntentIcon className="size-4" />
                    {getLeadIntentButtonLabel(leadType)}
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function LeadCaptureCard({
  businessId,
  businessName,
  businessState,
  businessCity,
  businessCategory,
  businessPhone,
}: LeadCaptureCardProps) {
  return (
    <div
      id="lead-form"
      className="rounded-[1.75rem] border border-[#dbe8f3] bg-white/90 p-4 shadow-[0_24px_55px_-42px_rgba(47,92,138,0.28)] sm:p-5"
    >
      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#7390ab]">
        Lead capture
      </p>
      <h3 className="mt-2 text-[1.4rem] font-display font-semibold leading-tight text-[#173456]">
        Start a conversation with {businessName}
      </h3>
      <p className="mt-2 text-sm leading-7 text-[#5f7a97]">
        Choose how you want to reach out. Each action opens an Allmark-styled lead form so your
        request is stored before contact begins.
      </p>

      <div className="mt-5 grid gap-3">
        <LeadIntentModalButton
          businessId={businessId}
          businessName={businessName}
          businessState={businessState}
          businessCity={businessCity}
          businessCategory={businessCategory}
          leadType="enquiry"
          label="Send Enquiry"
          leadSource="business_detail"
          className="justify-center"
        />
        <LeadIntentModalButton
          businessId={businessId}
          businessName={businessName}
          businessState={businessState}
          businessCity={businessCity}
          businessCategory={businessCategory}
          leadType="get_quote"
          label="Get Quote"
          leadSource="business_detail"
          variant="outline"
          className="justify-center border-[#d7e5f0] bg-white text-[#1f3f66] hover:bg-[#f5faff]"
        />
        <LeadIntentModalButton
          businessId={businessId}
          businessName={businessName}
          businessState={businessState}
          businessCity={businessCity}
          businessCategory={businessCategory}
          leadType="request_callback"
          label="Request Callback"
          leadSource="business_detail"
          variant="ghost"
          className="justify-center border border-[#d7e5f0] bg-[#f8fbff] text-[#37587f] hover:bg-[#eef5fb] hover:text-[#173456]"
        />
        {businessPhone ? (
          <LeadIntentModalButton
            businessId={businessId}
            businessName={businessName}
            businessState={businessState}
            businessCity={businessCity}
            businessCategory={businessCategory}
            leadType="whatsapp_lead"
            label="WhatsApp Lead"
            leadSource="business_detail"
            variant="ghost"
            afterSubmitHref={buildWhatsAppLink(businessPhone, businessName)}
            afterSubmitTarget="_blank"
            className="justify-center border border-[#d7e5f0] bg-[#f8fbff] text-[#37587f] hover:bg-[#eef5fb] hover:text-[#173456]"
          />
        ) : null}
      </div>
    </div>
  );
}
