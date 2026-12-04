import { NextResponse, type NextRequest } from "next/server";
import { requireAdminApiAuth } from "../_utils";
import {
  buildCategoryDistribution,
  buildRecentListingActivity,
  buildStateDistribution,
  fetchAdminBusinessesFromSupabase,
} from "@/src/lib/supabase-businesses";
import { fetchImportBatches } from "@/src/lib/supabase-admin-platform";
import { fetchAdminLeadsFromSupabase } from "@/src/lib/supabase-leads";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const { access, response } = await requireAdminApiAuth(request);

  if (response) {
    return response;
  }

  try {
    const [businesses, leads, importBatches] = await Promise.all([
      fetchAdminBusinessesFromSupabase(),
      fetchAdminLeadsFromSupabase().catch(() => []),
      fetchImportBatches(5),
    ]);

    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const newImports = importBatches.filter((batch) => {
      const created = Date.parse(batch.createdAt);
      return Number.isFinite(created) && created >= sevenDaysAgo;
    }).length;

    const leadActivity = leads.slice(0, 5).map((lead) => ({
      id: `lead-${lead.id}`,
      type: "lead",
      label: `${lead.name || "Lead"} · ${lead.leadType} · ${lead.city || lead.businessCity || "—"}`,
      createdAt: lead.createdAt ?? new Date().toISOString(),
    }));

    const listingActivity = buildRecentListingActivity(businesses, 5);
    const recentActivity = [...listingActivity, ...leadActivity]
      .sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt))
      .slice(0, 10);

    return NextResponse.json({
      admin: access,
      stats: {
        totalListings: businesses.length,
        totalLeads: leads.length,
        newImports,
        pendingApprovals: businesses.filter((b) => b.status === "PENDING").length,
        approvedListings: businesses.filter((b) => b.status === "APPROVED").length,
        categoryDistribution: buildCategoryDistribution(businesses),
        stateDistribution: buildStateDistribution(businesses),
        recentActivity,
        recentImports: importBatches,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "We couldn't load admin dashboard stats.",
      },
      { status: 500 },
    );
  }
}

