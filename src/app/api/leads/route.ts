import { NextResponse } from "next/server";
import {
  createLeadInSupabase,
  LeadSubmissionError,
  type LeadType,
} from "@/src/lib/supabase-leads";

export const runtime = "nodejs";

function isLeadType(value: unknown): value is LeadType {
  return (
    value === "enquiry" ||
    value === "get_quote" ||
    value === "request_callback" ||
    value === "whatsapp_lead" ||
    value === "whatsapp_click" ||
    value === "call_click"
  );
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json().catch(() => null)) as
      | {
          businessId?: unknown;
          name?: unknown;
          phone?: unknown;
          email?: unknown;
          city?: unknown;
          area?: unknown;
          state?: unknown;
          category?: unknown;
          message?: unknown;
          source?: unknown;
          leadSource?: unknown;
          leadType?: unknown;
        }
      | null;

    const businessId = Number(payload?.businessId);

    const lead = await createLeadInSupabase({
      businessId,
      name: typeof payload?.name === "string" ? payload.name : undefined,
      phone: typeof payload?.phone === "string" ? payload.phone : undefined,
      email: typeof payload?.email === "string" ? payload.email : undefined,
      city: typeof payload?.city === "string" ? payload.city : undefined,
      area: typeof payload?.area === "string" ? payload.area : undefined,
      state: typeof payload?.state === "string" ? payload.state : undefined,
      category: typeof payload?.category === "string" ? payload.category : undefined,
      message: typeof payload?.message === "string" ? payload.message : undefined,
      source: typeof payload?.source === "string" ? payload.source : undefined,
      leadSource: typeof payload?.leadSource === "string" ? payload.leadSource : undefined,
      leadType: isLeadType(payload?.leadType) ? payload.leadType : "enquiry",
    });

    return NextResponse.json({ lead });
  } catch (error) {
    if (error instanceof LeadSubmissionError) {
      return NextResponse.json(
        {
          code: error.code,
          message: error.message,
        },
        { status: error.code === "INVALID_INPUT" ? 400 : 500 },
      );
    }

    return NextResponse.json(
      {
        code: "INSERT_FAILED",
        message:
          error instanceof Error
            ? error.message
            : "We couldn't save this lead right now. Please try again.",
      },
      { status: 500 },
    );
  }
}
