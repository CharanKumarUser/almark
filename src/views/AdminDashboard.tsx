"use client";

import { useEffect, useMemo, useState, type ElementType } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Download,
  Filter,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  ReceiptText,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  Users,
  XCircle,
} from "lucide-react";
import { AdminBusinessDetailPane } from "@/src/components/admin/AdminBusinessDetailPane";
import { AdminDashboardShell } from "@/src/components/admin/AdminDashboardShell";
import { AdminTeamManager } from "@/src/components/admin/AdminTeamManager";
import type { AdminAccess, AdminRole } from "@/src/lib/admin-auth";
import { ADMIN_PANELS, type AdminPanel } from "@/src/lib/admin-panels";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import type { Business } from "../lib/businesses";
import type { LeadRecord, LeadStatus } from "../lib/supabase-leads";

type DashboardTab = "PENDING" | "APPROVED" | "REJECTED";
type QueueFilter = "PENDING" | "REJECTED";
type LeadFilter = "all" | "today" | "whatsapp" | "calls" | "enquiries";

interface AdminDashboardProps {
  initialAdmin: AdminAccess;
}

interface AdminBusinessesResponse {
  admin?: AdminAccess;
  businesses?: Business[];
  message?: unknown;
}

interface AdminLeadsResponse {
  admin?: AdminAccess;
  leads?: LeadRecord[];
  message?: unknown;
}

interface MetricCardDefinition {
  label: string;
  value: number;
  icon: ElementType;
  accent: string;
  panels: AdminPanel[];
}

const dashboardDateFormatter = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
});

const dashboardClockFormatter = new Intl.DateTimeFormat("en-IN", {
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});

const leadFilterOptions: Array<{
  value: LeadFilter;
  label: string;
}> = [
  { value: "all", label: "All leads" },
  { value: "today", label: "Today" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "calls", label: "Calls" },
  { value: "enquiries", label: "Enquiries" },
];

const leadStatusOptions: LeadStatus[] = [
  "NEW",
  "CONTACTED",
  "CONVERTED",
  "CLOSED",
  "SPAM",
];

function getStatusValue(business: Business): DashboardTab {
  if (business.status === "APPROVED" || business.status === "REJECTED") {
    return business.status;
  }

  return "PENDING";
}

function formatBusinessDate(value?: string) {
  if (!value) {
    return "Not available";
  }

  const parsedDate = new Date(value);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return dashboardDateFormatter.format(parsedDate);
}

function escapeCsvValue(value: string) {
  return `"${value.replace(/"/g, '""')}"`;
}

function downloadLeadsAsCsv(leads: LeadRecord[]) {
  if (typeof window === "undefined" || leads.length === 0) {
    return;
  }

  const rows = [
    [
      "Customer Name",
      "Phone",
      "Email",
      "City",
      "Category",
      "Business Name",
      "Lead Type",
      "Status",
      "Source",
      "Lead Source",
      "Created Date",
      "Message",
    ].join(","),
    ...leads.map((lead) =>
      [
        lead.name || "Not provided",
        lead.phone || "Not provided",
        lead.email || "Not provided",
        lead.city || lead.businessCity || "Not provided",
        lead.category || lead.businessCategory || "Not provided",
        lead.businessName ?? `Business #${lead.businessId}`,
        formatLeadTypeLabel(String(lead.leadType)),
        lead.status,
        lead.source || "website",
        lead.leadSource || "website",
        formatBusinessDate(lead.createdAt),
        lead.message || "No message provided.",
      ]
        .map((cell) => escapeCsvValue(cell))
        .join(","),
    ),
  ].join("\n");

  const blob = new Blob([rows], {
    type: "text/csv;charset=utf-8;",
  });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  const fileDate = new Date().toISOString().slice(0, 10);

  link.href = url;
  link.download = `allmark-leads-${fileDate}.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

function isLeadFromToday(value?: string) {
  if (!value) {
    return false;
  }

  const parsedDate = new Date(value);

  if (Number.isNaN(parsedDate.getTime())) {
    return false;
  }

  const now = new Date();

  return (
    parsedDate.getFullYear() === now.getFullYear() &&
    parsedDate.getMonth() === now.getMonth() &&
    parsedDate.getDate() === now.getDate()
  );
}

function getStatusBadgeClassName(status: DashboardTab) {
  if (status === "APPROVED") {
    return "border border-emerald-200 bg-emerald-50 text-emerald-700";
  }

  if (status === "REJECTED") {
    return "border border-rose-200 bg-rose-50 text-rose-700";
  }

  return "border border-amber-200 bg-amber-50 text-amber-700";
}

function getStatusLabel(status: DashboardTab) {
  if (status === "APPROVED") {
    return "APPROVED";
  }

  if (status === "REJECTED") {
    return "REJECTED";
  }

  return "PENDING";
}

function getLeadTypeBadgeClassName(leadType: string) {
  if (leadType === "whatsapp_click") {
    return "border border-emerald-200 bg-emerald-50 text-emerald-700";
  }

  if (leadType === "call_click") {
    return "border border-sky-200 bg-sky-50 text-sky-700";
  }

  if (leadType === "request_callback") {
    return "border border-violet-200 bg-violet-50 text-violet-700";
  }

  return "border border-amber-200 bg-amber-50 text-amber-700";
}

function formatLeadTypeLabel(leadType: string) {
  if (leadType === "get_quote") {
    return "quote";
  }

  if (leadType === "whatsapp_lead") {
    return "whatsapp lead";
  }

  if (leadType === "request_callback") {
    return "callback";
  }

  if (leadType === "whatsapp_click") {
    return "whatsapp";
  }

  if (leadType === "call_click") {
    return "call";
  }

  return leadType.replace(/_/g, " ");
}

function canDeleteListing(role: AdminRole | null | undefined) {
  return role === "OWNER" || role === "ADMIN";
}

function sortBusinessesForDashboard(left: Business, right: Business) {
  const leftCreatedAt = left.createdAt ? Date.parse(left.createdAt) : 0;
  const rightCreatedAt = right.createdAt ? Date.parse(right.createdAt) : 0;

  if (rightCreatedAt !== leftCreatedAt) {
    return rightCreatedAt - leftCreatedAt;
  }

  if ((right.featured ? 1 : 0) !== (left.featured ? 1 : 0)) {
    return Number(right.featured) - Number(left.featured);
  }

  return right.id - left.id;
}

function DashboardMetricCard({ label, value, icon: Icon, accent }: MetricCardDefinition) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm transition hover:border-blue-200/80 hover:shadow-md">
      <div
        className={cn(
          "flex size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm",
          accent,
        )}
      >
        <Icon className="size-5" />
      </div>
      <div className="min-w-0">
        <p className="text-2xl font-semibold tabular-nums tracking-tight text-slate-900">{value}</p>
        <p className="mt-0.5 truncate text-sm text-slate-500">{label}</p>
      </div>
    </div>
  );
}


function EmptyState({
  title,
  description,
  icon: Icon,
  tone = "neutral",
}: {
  title: string;
  description: string;
  icon: ElementType;
  tone?: "neutral" | "alert";
}) {
  return (
    <div
      className={cn(
        "rounded-[1.5rem] border border-dashed px-6 py-12 text-center",
        tone === "alert"
          ? "border-rose-200 bg-rose-50/70 text-rose-700"
          : "border-[#d8e8f3] bg-[#f8fbff] text-[#607fa1]",
      )}
    >
      <div className="mx-auto flex size-14 items-center justify-center rounded-full border border-white/80 bg-white/88 shadow-[0_12px_26px_rgba(86,128,165,0.08)]">
        <Icon className="size-6 text-[#4b86f6]" />
      </div>
      <h3 className="mt-5 text-xl font-display font-semibold text-[#173456]">{title}</h3>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-current">{description}</p>
    </div>
  );
}

function BusinessTable({
  businesses,
  selectedBusinessId,
  busyAction,
  currentAdminRole,
  onSelect,
  onApprove,
  onReject,
  onDelete,
}: {
  businesses: Business[];
  selectedBusinessId: number | null;
  busyAction:
    | {
        businessId: number;
        action: "approve" | "reject" | "delete" | "logout";
      }
    | null;
  currentAdminRole: AdminRole | null | undefined;
  onSelect: (businessId: number) => void;
  onApprove: (business: Business) => void;
  onReject: (business: Business) => void;
  onDelete: (business: Business) => void;
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full table-fixed border-collapse">
        <thead className="bg-[#f7fbff]">
          <tr className="text-left text-xs font-bold uppercase tracking-[0.18em] text-[#6d89a6]">
            <th className="px-4 py-4">Business</th>
            <th className="px-4 py-4">Category</th>
            <th className="px-4 py-4">City / Area</th>
            <th className="px-4 py-4">Status</th>
            <th className="px-4 py-4">Created</th>
            <th className="px-4 py-4">Actions</th>
          </tr>
        </thead>
        <tbody>
          {businesses.map((business) => {
            const status = getStatusValue(business);
            const isSelected = selectedBusinessId === business.id;
            const isBusyForBusiness = busyAction?.businessId === business.id;

            return (
              <tr
                key={business.id}
                onClick={() => onSelect(business.id)}
                className={cn(
                  "cursor-pointer border-t border-[#eef4f8] align-top transition hover:bg-[#fbfdff]",
                  isSelected && "bg-[#f8fbff]",
                )}
              >
                <td className="px-4 py-4">
                  <div className="flex flex-col gap-1.5">
                    <p className="font-semibold text-[#173456]">{business.name}</p>
                    <p className="text-sm text-[#607fa1] line-clamp-2">{business.address}</p>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <div className="flex flex-col gap-2">
                    <span className="inline-flex w-fit rounded-full border border-[#d7e6f4] bg-[#f8fbff] px-3 py-1 text-xs font-semibold text-[#31527d]">
                      {business.category}
                    </span>
                    {business.subcategory ? (
                      <span className="inline-flex w-fit rounded-full border border-[#e8edf2] bg-white px-3 py-1 text-xs font-medium text-[#607fa1]">
                        {business.subcategory}
                      </span>
                    ) : null}
                  </div>
                </td>
                <td className="px-4 py-4">
                  <div className="flex flex-col gap-1.5 text-sm">
                    <span className="font-semibold text-[#173456]">{business.city}</span>
                    <span className="text-[#607fa1]">{business.area}</span>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <span
                    className={cn(
                      "inline-flex rounded-full px-3 py-1 text-xs font-bold uppercase",
                      getStatusBadgeClassName(status),
                    )}
                  >
                    {getStatusLabel(status)}
                  </span>
                </td>
                <td className="px-4 py-4 text-sm text-[#607fa1]">
                  {formatBusinessDate(business.createdAt)}
                </td>
                <td className="px-4 py-4">
                  <div className="flex flex-wrap gap-2" onClick={(event) => event.stopPropagation()}>
                    {status !== "APPROVED" ? (
                      <Button
                        size="xs"
                        onClick={() => onApprove(business)}
                        disabled={isBusyForBusiness}
                        className="rounded-full bg-[#1f9d55] text-white hover:bg-[#19864a]"
                      >
                        {isBusyForBusiness && busyAction?.action === "approve" ? (
                          <LoaderCircle className="size-3 animate-spin" />
                        ) : (
                          <CheckCircle2 className="size-3" />
                        )}
                        Approve
                      </Button>
                    ) : null}

                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => onReject(business)}
                      disabled={isBusyForBusiness}
                      className="rounded-full border-[#f3c7c0] bg-white text-rose-700 hover:bg-rose-50"
                    >
                      {isBusyForBusiness && busyAction?.action === "reject" ? (
                        <LoaderCircle className="size-3 animate-spin" />
                      ) : (
                        <XCircle className="size-3" />
                      )}
                      Reject
                    </Button>                    {canDeleteListing(currentAdminRole) ? (
                      <Button
                        size="xs"
                        variant="destructive"
                        onClick={() => onDelete(business)}
                        disabled={isBusyForBusiness}
                        className="rounded-full"
                      >
                        {isBusyForBusiness && busyAction?.action === "delete" ? (
                          <LoaderCircle className="size-3 animate-spin" />
                        ) : (
                          <Trash2 className="size-3" />
                        )}
                        Delete
                      </Button>
                    ) : null}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}


export default function AdminDashboard({ initialAdmin }: AdminDashboardProps) {
  const router = useRouter();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [currentAdmin, setCurrentAdmin] = useState<AdminAccess | null>(initialAdmin);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingLeads, setIsLoadingLeads] = useState(true);
  const [leadLoadError, setLeadLoadError] = useState<string | null>(null);
  const [activePanel, setActivePanel] = useState<AdminPanel>(
    initialAdmin.allowedPanels[0] ?? "businesses",
  );
  const [queueFilter, setQueueFilter] = useState<QueueFilter>("PENDING");
  const [leadFilter, setLeadFilter] = useState<LeadFilter>("all");
  const [leadStatusFilter, setLeadStatusFilter] = useState<LeadStatus | "all">("all");
  const [leadCategoryFilter, setLeadCategoryFilter] = useState("all");
  const [leadCityFilter, setLeadCityFilter] = useState("all");
  const [leadSearch, setLeadSearch] = useState("");
  const [selectedBusinessId, setSelectedBusinessId] = useState<number | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [currentTime, setCurrentTime] = useState(() => new Date());
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);
  const [busyAction, setBusyAction] = useState<{
    businessId: number;
    action: "approve" | "reject" | "delete" | "logout";
  } | null>(null);
  const [busyLeadId, setBusyLeadId] = useState<number | null>(null);
  const [teamAdminCount, setTeamAdminCount] = useState(0);
  const allowedPanels = useMemo(
    () =>
      currentAdmin?.allowedPanels?.length
        ? ADMIN_PANELS.filter((panel) => currentAdmin.allowedPanels.includes(panel))
        : initialAdmin.allowedPanels,
    [currentAdmin?.allowedPanels, initialAdmin.allowedPanels],
  );
  const canAccessListings = allowedPanels.includes("businesses") || allowedPanels.includes("queue");
  const canAccessLeads = allowedPanels.includes("leads");
  const canAccessTeam = allowedPanels.includes("team");

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setCurrentTime(new Date());
    }, 60_000);

    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    const loadDashboardData = async () => {
      if (!canAccessListings) {
        setBusinesses([]);
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch("/api/admin/businesses", {
          method: "GET",
          cache: "no-store",
        });
        const payload = (await response.json().catch(() => null)) as AdminBusinessesResponse | null;

        if (response.status === 401) {
          router.replace("/admin/login");
          router.refresh();
          return;
        }

        if (!response.ok) {
          throw new Error(
            typeof payload?.message === "string" && payload.message.trim().length > 0
              ? payload.message
              : "We couldn't load the admin dashboard right now.",
          );
        }

        setCurrentAdmin(payload?.admin ?? null);
        setBusinesses(Array.isArray(payload?.businesses) ? payload.businesses : []);
      } catch (error) {
        setFeedback({
          tone: "error",
          message:
            error instanceof Error
              ? error.message
              : "We couldn't load the admin dashboard right now.",
        });
      } finally {
        setIsLoading(false);
      }
    };

    const loadLeads = async () => {
      if (!canAccessLeads) {
        setLeads([]);
        setLeadLoadError(null);
        setIsLoadingLeads(false);
        return;
      }

      setIsLoadingLeads(true);
      setLeadLoadError(null);

      try {
        const response = await fetch("/api/admin/leads", {
          method: "GET",
          cache: "no-store",
        });
        const payload = (await response.json().catch(() => null)) as AdminLeadsResponse | null;

        if (response.status === 401) {
          router.replace("/admin/login");
          router.refresh();
          return;
        }

        if (!response.ok) {
          throw new Error(
            typeof payload?.message === "string" && payload.message.trim().length > 0
              ? payload.message
              : "We couldn't load admin leads right now.",
          );
        }

        if (payload?.admin) {
          setCurrentAdmin(payload.admin);
        }
        setLeads(Array.isArray(payload?.leads) ? payload.leads : []);
      } catch (error) {
        setLeads([]);
        setLeadLoadError(
          error instanceof Error ? error.message : "We couldn't load admin leads right now.",
        );
      } finally {
        setIsLoadingLeads(false);
      }
    };

    void loadDashboardData();
    void loadLeads();
  }, [canAccessLeads, canAccessListings, router]);

  const approvedBusinesses = useMemo(
    () =>
      businesses
        .filter((business) => getStatusValue(business) === "APPROVED")
        .slice()
        .sort(sortBusinessesForDashboard),
    [businesses],
  );

  const pendingBusinesses = useMemo(
    () =>
      businesses
        .filter((business) => getStatusValue(business) === "PENDING")
        .slice()
        .sort(sortBusinessesForDashboard),
    [businesses],
  );

  const rejectedBusinesses = useMemo(
    () =>
      businesses
        .filter((business) => getStatusValue(business) === "REJECTED")
        .slice()
        .sort(sortBusinessesForDashboard),
    [businesses],
  );

  const businessMetrics = useMemo<MetricCardDefinition[]>(
    () => [
      {
        label: "Total businesses",
        value: businesses.length,
        icon: Building2,
        accent: "from-blue-500 to-indigo-600",
        panels: ["businesses", "queue"],
      },
      {
        label: "Live listings",
        value: approvedBusinesses.length,
        icon: BadgeCheck,
        accent: "from-emerald-500 to-teal-600",
        panels: ["businesses", "queue"],
      },
      {
        label: "Pending review",
        value: pendingBusinesses.length,
        icon: Clock3,
        accent: "from-amber-400 to-orange-500",
        panels: ["queue"],
      },
      {
        label: "Total leads",
        value: leads.length,
        icon: Users,
        accent: "from-violet-500 to-purple-600",
        panels: ["leads"],
      },
      {
        label: "Leads today",
        value: leads.filter((lead) => isLeadFromToday(lead.createdAt)).length,
        icon: CalendarDays,
        accent: "from-blue-500 to-indigo-600",
        panels: ["leads"],
      },
    ],
    [approvedBusinesses.length, businesses.length, leads],
  );
  const visibleMetrics = useMemo(
    () =>
      businessMetrics.filter((metric) =>
        metric.panels.some((panel) => allowedPanels.includes(panel)),
      ),
    [allowedPanels, businessMetrics],
  );

  const visibleBusinesses = useMemo(() => {
    if (activePanel === "queue") {
      return queueFilter === "PENDING" ? pendingBusinesses : rejectedBusinesses;
    }

    return businesses.slice().sort(sortBusinessesForDashboard);
  }, [activePanel, approvedBusinesses, businesses, pendingBusinesses, queueFilter, rejectedBusinesses]);

  const selectedBusiness =
    visibleBusinesses.find((business) => business.id === selectedBusinessId) ?? visibleBusinesses[0] ?? null;

  const availableLeadCategories = useMemo(
    () =>
      [
        ...new Set(
          leads
            .map((lead) => lead.category || lead.businessCategory)
            .filter((value): value is string => Boolean(value)),
        ),
      ].sort(),
    [leads],
  );

  const availableLeadCities = useMemo(
    () =>
      [
        ...new Set(
          leads
            .map((lead) => lead.city || lead.businessCity)
            .filter((value): value is string => Boolean(value)),
        ),
      ].sort(),
    [leads],
  );

  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      const matchesQuickFilter =
        leadFilter === "today"
          ? isLeadFromToday(lead.createdAt)
          : leadFilter === "whatsapp"
            ? lead.leadType === "whatsapp_click" || lead.leadType === "whatsapp_lead"
            : leadFilter === "calls"
              ? lead.leadType === "call_click"
              : leadFilter === "enquiries"
                ? lead.leadType === "enquiry" ||
                  lead.leadType === "request_callback" ||
                  lead.leadType === "get_quote"
                : true;

      const matchesStatus =
        leadStatusFilter === "all" ? true : lead.status === leadStatusFilter;
      const matchesCategory =
        leadCategoryFilter === "all"
          ? true
          : (lead.category || lead.businessCategory || "").toLowerCase() ===
            leadCategoryFilter.toLowerCase();
      const matchesCity =
        leadCityFilter === "all"
          ? true
          : (lead.city || lead.businessCity || "").toLowerCase() === leadCityFilter.toLowerCase();
      const normalizedSearch = leadSearch.trim().toLowerCase();
      const matchesSearch =
        normalizedSearch.length === 0
          ? true
          : [
              lead.name,
              lead.phone,
              lead.email,
              lead.businessName,
              lead.city,
              lead.businessCity,
              lead.category,
              lead.businessCategory,
            ]
              .filter(Boolean)
              .some((value) => value?.toLowerCase().includes(normalizedSearch));

      return (
        matchesQuickFilter &&
        matchesStatus &&
        matchesCategory &&
        matchesCity &&
        matchesSearch
      );
    });
  }, [leadCategoryFilter, leadCityFilter, leadFilter, leadSearch, leadStatusFilter, leads]);

  useEffect(() => {
    const hasSelectedBusiness = visibleBusinesses.some((business) => business.id === selectedBusinessId);
    const nextSelectedBusinessId = hasSelectedBusiness
      ? selectedBusinessId
      : visibleBusinesses[0]?.id ?? null;

    if (nextSelectedBusinessId !== selectedBusinessId) {
      setSelectedBusinessId(nextSelectedBusinessId);
    }
  }, [selectedBusinessId, visibleBusinesses]);

  useEffect(() => {
    setRejectionReason(selectedBusiness?.rejectionReason ?? "");
  }, [selectedBusiness?.id, selectedBusiness?.rejectionReason]);

  useEffect(() => {
    const fallbackPanel = allowedPanels[0] ?? "businesses";

    if (!allowedPanels.includes(activePanel)) {
      setActivePanel(fallbackPanel);
    }
  }, [activePanel, allowedPanels]);

  const updateBusinessInState = (updatedBusiness: Business) => {
    setBusinesses((current) =>
      current.map((business) => (business.id === updatedBusiness.id ? updatedBusiness : business)),
    );
  };

  const removeBusinessFromState = (businessId: number) => {
    setBusinesses((current) => current.filter((business) => business.id !== businessId));
  };

  const runBusinessAction = async ({
    businessId,
    action,
    endpoint,
    method,
    body,
    successMessage,
  }: {
    businessId: number;
    action: "approve" | "reject" | "delete";
    endpoint: string;
    method: "PATCH" | "DELETE";
    body?: Record<string, unknown>;
    successMessage: string;
  }) => {
    setBusyAction({ businessId, action });
    setFeedback(null);

    try {
      const response = await fetch(endpoint, {
        method,
        headers: body
          ? {
              "Content-Type": "application/json",
            }
          : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      const payload = (await response.json().catch(() => null)) as
        | {
            business?: Business;
            message?: unknown;
          }
        | null;

      if (response.status === 401) {
        router.replace("/admin/login");
        router.refresh();
        return;
      }

      if (!response.ok) {
        throw new Error(
          typeof payload?.message === "string" && payload.message.trim().length > 0
            ? payload.message
            : "We couldn't complete that admin action right now.",
        );
      }

      if (method === "DELETE") {
        removeBusinessFromState(businessId);
      } else if (payload?.business) {
        updateBusinessInState(payload.business);
      }

      setFeedback({
        tone: "success",
        message: successMessage,
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message:
          error instanceof Error
            ? error.message
            : "We couldn't complete that admin action right now.",
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleLeadStatusUpdate = async (leadId: number, status: LeadStatus) => {
    setBusyLeadId(leadId);
    setFeedback(null);

    try {
      const response = await fetch(`/api/admin/leads/${leadId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });
      const payload = (await response.json().catch(() => null)) as
        | {
            lead?: LeadRecord;
            message?: unknown;
          }
        | null;

      if (response.status === 401) {
        router.replace("/admin/login");
        router.refresh();
        return;
      }

      if (!response.ok || !payload?.lead) {
        throw new Error(
          typeof payload?.message === "string" && payload.message.trim().length > 0
            ? payload.message
            : "We couldn't update the lead status right now.",
        );
      }

      setLeads((current) =>
        current.map((lead) => (lead.id === payload.lead?.id ? payload.lead : lead)),
      );
      setFeedback({
        tone: "success",
        message: `Lead #${leadId} updated to ${status}.`,
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message:
          error instanceof Error
            ? error.message
            : "We couldn't update the lead status right now.",
      });
    } finally {
      setBusyLeadId(null);
    }
  };

  const handleApproveBusiness = (business: Business) => {
    void runBusinessAction({
      businessId: business.id,
      action: "approve",
      endpoint: `/api/admin/businesses/${business.id}/approve`,
      method: "PATCH",
      successMessage: `${business.name} is now live on Allmark.`,
    });
  };

  const handleRejectBusiness = (business: Business, reasonOverride?: string) => {
    const reason = (reasonOverride ?? rejectionReason).trim();

    if (reason.length === 0) {
      setFeedback({
        tone: "error",
        message: "Add a rejection reason before hiding or rejecting a listing.",
      });
      return;
    }

    setSelectedBusinessId(business.id);
    setRejectionReason(reason);

    void runBusinessAction({
      businessId: business.id,
      action: "reject",
      endpoint: `/api/admin/businesses/${business.id}/reject`,
      method: "PATCH",
      body: {
        reason,
      },
      successMessage: `${business.name} has been rejected and kept hidden.`,
    });
  };

  const handleQuickReject = (business: Business) => {
    const reason = window.prompt(
      `Why should ${business.name} be rejected?`,
      business.rejectionReason ?? "",
    );

    if (reason === null) {
      return;
    }

    handleRejectBusiness(business, reason);
  };

  const handleDeleteBusiness = (business: Business) => {
    const shouldDelete = window.confirm(
      `Delete ${business.name}? This removes the listing and uploaded gallery images.`,
    );

    if (!shouldDelete) {
      return;
    }

    void runBusinessAction({
      businessId: business.id,
      action: "delete",
      endpoint: `/api/admin/businesses/${business.id}`,
      method: "DELETE",
      successMessage: `${business.name} has been deleted.`,
    });
  };

  const handleLogout = async () => {
    setBusyAction({ businessId: 0, action: "logout" });
    setFeedback(null);

    try {
      const response = await fetch("/api/admin/login", {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("We couldn't sign out of the admin dashboard right now.");
      }

      router.replace("/admin/login");
      router.refresh();
    } catch (error) {
      setFeedback({
        tone: "error",
        message:
          error instanceof Error
            ? error.message
            : "We couldn't sign out of the admin dashboard right now.",
      });
      setBusyAction(null);
    }
  };

  const adminPanelNav = useMemo(
    () =>
      ADMIN_PANELS.filter((panel) => allowedPanels.includes(panel)).map((panel) => {
        if (panel === "businesses") {
          return {
            value: panel,
            label: "Businesses",
            icon: LayoutDashboard,
            count: businesses.length,
          };
        }

        if (panel === "queue") {
          return {
            value: panel,
            label: "Review queue",
            icon: Filter,
            count: pendingBusinesses.length + rejectedBusinesses.length,
          };
        }

        if (panel === "team") {
          return {
            value: panel,
            label: "Admin team",
            icon: ShieldCheck,
            count: teamAdminCount,
          };
        }

        return {
          value: panel,
          label: "Leads",
          icon: Users,
          count: leads.length,
        };
      }),
    [
      allowedPanels,
      businesses.length,
      leads.length,
      pendingBusinesses.length,
      rejectedBusinesses.length,
      teamAdminCount,
    ],
  );

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-4 text-sm font-medium text-slate-700 shadow-sm">
          <LoaderCircle className="size-4 animate-spin text-blue-600" />
          Loading admin dashboard...
        </div>
      </div>
    );
  }

  return (
    <AdminDashboardShell
      activePanel={activePanel}
      onPanelChange={setActivePanel}
      navItems={adminPanelNav}
      currentTime={currentTime}
      currentAdmin={currentAdmin}
      onLogout={handleLogout}
      isLoggingOut={busyAction?.action === "logout"}
    >
      <div className="flex flex-1 flex-col gap-4">
          <div className="grid shrink-0 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {visibleMetrics.map((metric) => (
              <DashboardMetricCard key={metric.label} {...metric} />
            ))}
          </div>

          {feedback ? (
            <div
              className={cn(
                "rounded-[1.45rem] px-5 py-4 text-sm shadow-[0_12px_24px_rgba(86,128,165,0.08)]",
                feedback.tone === "success"
                  ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border border-rose-200 bg-rose-50 text-rose-700",
              )}
            >
              {feedback.message}
            </div>
          ) : null}

          <Tabs
            value={activePanel}
            onValueChange={(value) => setActivePanel(value as AdminPanel)}
            className="flex flex-1 flex-col"
          >
            

            <TabsContent value="businesses" className="flex flex-1 flex-col">
              <div className="grid flex-1 gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(320px,400px)]">
                <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                    <div>
                      <h2 className="text-lg font-semibold text-slate-900">All listings</h2>
                      <p className="mt-1 text-sm text-slate-500">Approve, reject, or delete businesses.</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-full border border-[#d8e8f3] bg-[#f8fbff] px-3 py-1.5 text-xs font-semibold text-[#5a7795]">
                        {businesses.length} total listings
                      </span>
                      <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                        {approvedBusinesses.length} live
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex-1 overflow-x-auto">
                    {businesses.length > 0 ? (
                      <BusinessTable
                        businesses={visibleBusinesses}
                        selectedBusinessId={selectedBusinessId}
                        busyAction={busyAction}
                        currentAdminRole={currentAdmin?.role}
                        onSelect={setSelectedBusinessId}
                        onApprove={handleApproveBusiness}
                        onReject={handleQuickReject}
                        onDelete={handleDeleteBusiness}
                      />
                    ) : (
                      <EmptyState
                        title="No businesses available"
                        description="When listings arrive from the business onboarding flow, they will appear here for moderation and visibility control."
                        icon={Building2}
                      />
                    )}
                  </div>
                </div>

                <div>
                  <AdminBusinessDetailPane
                    business={selectedBusiness}
                    rejectionReason={rejectionReason}
                    onChangeRejectionReason={setRejectionReason}
                    onApprove={handleApproveBusiness}
                    onReject={handleRejectBusiness}
                    onDelete={handleDeleteBusiness}
                    busyAction={busyAction}
                    currentAdminRole={currentAdmin?.role}
                    dateFormatter={dashboardDateFormatter}
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="queue" className="space-y-6">
              <div className="rounded-[1.8rem] border border-[#d8e8f3] bg-white/92 p-5 shadow-[0_18px_40px_rgba(86,128,165,0.1)]">
                <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#6d89a6]">
                      Quality Queue
                    </p>
                    <h2 className="mt-2 text-2xl font-display font-semibold text-[#173456]">
                      Pending and rejected review lanes
                    </h2>
                    <p className="mt-2 max-w-2xl text-sm leading-7 text-[#607fa1]">
                      Separate new review work from rejected or spam cleanup so the queue stays easy
                      to scan.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {(["PENDING", "REJECTED"] as QueueFilter[]).map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setQueueFilter(status)}
                        className={cn(
                          "rounded-full border px-4 py-2 text-sm font-semibold transition",
                          queueFilter === status
                            ? status === "PENDING"
                              ? "border-amber-200 bg-amber-50 text-amber-700"
                              : "border-rose-200 bg-rose-50 text-rose-700"
                            : "border-[#d8e8f3] bg-[#f8fbff] text-[#607fa1]",
                        )}
                      >
                        {status === "PENDING" ? `Pending (${pendingBusinesses.length})` : `Rejected (${rejectedBusinesses.length})`}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-5 grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_380px]">
                  <div>
                    {visibleBusinesses.length > 0 ? (
                      <BusinessTable
                        businesses={visibleBusinesses}
                        selectedBusinessId={selectedBusinessId}
                        busyAction={busyAction}
                        currentAdminRole={currentAdmin?.role}
                        onSelect={setSelectedBusinessId}
                        onApprove={handleApproveBusiness}
                        onReject={handleQuickReject}
                        onDelete={handleDeleteBusiness}
                      />
                    ) : queueFilter === "PENDING" ? (
                      <EmptyState
                        title="No pending businesses"
                        description="Everything currently loaded has already been reviewed or published."
                        icon={ShieldCheck}
                      />
                    ) : (
                      <EmptyState
                        title="No rejected listings"
                        description="Rejected or spam listings will appear here when you need to audit or clean them up."
                        icon={ShieldAlert}
                      />
                    )}
                  </div>

                  <div>
                    <AdminBusinessDetailPane
                      business={selectedBusiness}
                      rejectionReason={rejectionReason}
                      onChangeRejectionReason={setRejectionReason}
                      onApprove={handleApproveBusiness}
                      onReject={handleRejectBusiness}
                      onDelete={handleDeleteBusiness}
                      busyAction={busyAction}
                      currentAdminRole={currentAdmin?.role}
                      dateFormatter={dashboardDateFormatter}
                    />
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="leads" className="space-y-6">
              <div className="rounded-[1.8rem] border border-[#d8e8f3] bg-white/92 p-5 shadow-[0_18px_40px_rgba(86,128,165,0.1)]">
                <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#6d89a6]">
                      Lead Inbox
                    </p>
                    <h2 className="mt-2 text-2xl font-display font-semibold text-[#173456]">
                      Customer intent and contact signals
                    </h2>
                    <p className="mt-2 max-w-2xl text-sm leading-7 text-[#607fa1]">
                      Review manual enquiries, callback requests, call clicks, and WhatsApp clicks
                      from one clean inbox.
                    </p>
                  </div>

                  <div className="flex flex-col gap-3 md:items-end">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => downloadLeadsAsCsv(filteredLeads)}
                      disabled={filteredLeads.length === 0}
                      className="rounded-full border-[#d8e8f3] bg-white px-5 text-[#244970]"
                    >
                      <Download className="size-4" />
                      Export CSV
                    </Button>

                    <div className="flex flex-wrap gap-2">
                      {leadFilterOptions.map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setLeadFilter(option.value)}
                          className={cn(
                            "rounded-full border px-4 py-2 text-sm font-semibold transition",
                            leadFilter === option.value
                              ? "border-[#4b86f6] bg-[#edf5ff] text-[#28598d]"
                              : "border-[#d8e8f3] bg-[#f8fbff] text-[#607fa1]",
                          )}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>

                    <div className="grid w-full gap-2 md:min-w-[30rem] md:grid-cols-4">
                      <select
                        value={leadStatusFilter}
                        onChange={(event) => setLeadStatusFilter(event.target.value as LeadStatus | "all")}
                        className="h-11 rounded-full border border-[#d8e8f3] bg-white px-4 text-sm text-[#244970] outline-none"
                      >
                        <option value="all">All statuses</option>
                        {leadStatusOptions.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                      <select
                        value={leadCategoryFilter}
                        onChange={(event) => setLeadCategoryFilter(event.target.value)}
                        className="h-11 rounded-full border border-[#d8e8f3] bg-white px-4 text-sm text-[#244970] outline-none"
                      >
                        <option value="all">All categories</option>
                        {availableLeadCategories.map((category) => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                        ))}
                      </select>
                      <select
                        value={leadCityFilter}
                        onChange={(event) => setLeadCityFilter(event.target.value)}
                        className="h-11 rounded-full border border-[#d8e8f3] bg-white px-4 text-sm text-[#244970] outline-none"
                      >
                        <option value="all">All cities</option>
                        {availableLeadCities.map((city) => (
                          <option key={city} value={city}>
                            {city}
                          </option>
                        ))}
                      </select>
                      <input
                        value={leadSearch}
                        onChange={(event) => setLeadSearch(event.target.value)}
                        placeholder="Search phone or name"
                        className="h-11 rounded-full border border-[#d8e8f3] bg-white px-4 text-sm text-[#244970] outline-none placeholder:text-[#7c94ad]"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-5">
                  {isLoadingLeads ? (
                    <div className="grid gap-3">
                      {Array.from({ length: 4 }).map((_, index) => (
                        <div
                          key={index}
                          className="h-24 animate-pulse rounded-[1.2rem] border border-[#e1edf5] bg-[#fbfdff]"
                        />
                      ))}
                    </div>
                  ) : leadLoadError ? (
                    <EmptyState
                      title="Lead inbox unavailable"
                      description={leadLoadError}
                      icon={Users}
                      tone="alert"
                    />
                  ) : filteredLeads.length > 0 ? (
                    <div className="overflow-x-auto rounded-[1.4rem] border border-[#dbeaf6] bg-white">
                      <table className="min-w-[980px] w-full border-collapse">
                        <thead className="bg-[#f7fbff]">
                          <tr className="text-left text-xs font-bold uppercase tracking-[0.18em] text-[#6d89a6]">
                            <th className="px-4 py-4">Customer</th>
                            <th className="px-4 py-4">Contact</th>
                            <th className="px-4 py-4">Business</th>
                            <th className="px-4 py-4">City / Category</th>
                            <th className="px-4 py-4">Lead Type</th>
                            <th className="px-4 py-4">Status</th>
                            <th className="px-4 py-4">Source</th>
                            <th className="px-4 py-4">Created</th>
                            <th className="px-4 py-4">Message</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredLeads.map((lead) => (
                            <tr key={lead.id} className="border-t border-[#eef4f8] align-top">
                              <td className="px-4 py-4">
                                <div className="flex flex-col gap-1.5">
                                  <p className="font-semibold text-[#173456]">
                                    {lead.name || "Not provided"}
                                  </p>
                                  <p className="text-sm text-[#607fa1]">
                                    Lead #{lead.id}
                                  </p>
                                </div>
                              </td>
                              <td className="px-4 py-4">
                                <div className="space-y-2 text-sm text-[#486785]">
                                  <p className="inline-flex items-center gap-2">
                                    <Phone className="size-3.5 text-[#4b86f6]" />
                                    <span>{lead.phone || "Not provided"}</span>
                                  </p>
                                  <p className="inline-flex items-center gap-2">
                                    <Mail className="size-3.5 text-[#4b86f6]" />
                                    <span>{lead.email || "Not provided"}</span>
                                  </p>
                                </div>
                              </td>
                              <td className="px-4 py-4">
                                <div className="flex flex-col gap-1.5">
                                  <p className="font-semibold text-[#173456]">
                                    {lead.businessName ?? `Business #${lead.businessId}`}
                                  </p>
                                  <p className="text-sm text-[#607fa1]">ID: {lead.businessId}</p>
                                </div>
                              </td>
                              <td className="px-4 py-4">
                                <div className="space-y-2 text-sm text-[#486785]">
                                  <p>{lead.city || lead.businessCity || "Not provided"}</p>
                                  <p>{lead.category || lead.businessCategory || "Not provided"}</p>
                                </div>
                              </td>
                              <td className="px-4 py-4">
                                <span
                                  className={cn(
                                    "inline-flex rounded-full px-3 py-1 text-xs font-bold uppercase",
                                    getLeadTypeBadgeClassName(String(lead.leadType)),
                                  )}
                                >
                                  {formatLeadTypeLabel(String(lead.leadType))}
                                </span>
                              </td>
                              <td className="px-4 py-4">
                                <select
                                  value={lead.status}
                                  onChange={(event) =>
                                    void handleLeadStatusUpdate(
                                      lead.id,
                                      event.target.value as LeadStatus,
                                    )
                                  }
                                  disabled={busyLeadId === lead.id}
                                  className="h-10 rounded-full border border-[#d8e8f3] bg-white px-3 text-xs font-semibold text-[#244970] outline-none"
                                >
                                  {leadStatusOptions.map((status) => (
                                    <option key={status} value={status}>
                                      {status}
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td className="px-4 py-4">
                                <span className="inline-flex rounded-full border border-[#d8e8f3] bg-[#f8fbff] px-3 py-1 text-xs font-semibold text-[#607fa1]">
                                  {lead.leadSource || lead.source || "website"}
                                </span>
                              </td>
                              <td className="px-4 py-4 text-sm text-[#607fa1]">
                                {formatBusinessDate(lead.createdAt)}
                              </td>
                              <td className="px-4 py-4">
                                <p className="inline-flex max-w-[24rem] items-start gap-2 text-sm leading-6 text-[#486785]">
                                  <MessageSquare className="mt-0.5 size-3.5 shrink-0 text-[#4b86f6]" />
                                  <span>{lead.message || "No message provided."}</span>
                                </p>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : leads.length === 0 ? (
                    <EmptyState
                      title="No leads yet"
                      description="Lead records will appear here after users send enquiries, request callbacks, or click call and WhatsApp actions on business pages."
                      icon={Users}
                    />
                  ) : (
                    <EmptyState
                      title="No leads match this filter"
                      description="Try switching the lead filter to review a different type of intent signal."
                      icon={MessageSquare}
                    />
                  )}
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-[1.45rem] border border-[#d8e8f3] bg-white/92 p-5 shadow-[0_14px_30px_rgba(86,128,165,0.08)]">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#6d89a6]">
                    Manual enquiries
                  </p>
                  <p className="mt-3 text-3xl font-display font-semibold text-[#173456]">
                    {
                      leads.filter(
                        (lead) =>
                          lead.leadType === "enquiry" ||
                          lead.leadType === "request_callback" ||
                          lead.leadType === "get_quote",
                      ).length
                    }
                  </p>
                </div>
                <div className="rounded-[1.45rem] border border-[#d8e8f3] bg-white/92 p-5 shadow-[0_14px_30px_rgba(86,128,165,0.08)]">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#6d89a6]">
                    WhatsApp intent
                  </p>
                  <p className="mt-3 text-3xl font-display font-semibold text-[#173456]">
                    {
                      leads.filter(
                        (lead) =>
                          lead.leadType === "whatsapp_click" ||
                          lead.leadType === "whatsapp_lead",
                      ).length
                    }
                  </p>
                </div>
                <div className="rounded-[1.45rem] border border-[#d8e8f3] bg-white/92 p-5 shadow-[0_14px_30px_rgba(86,128,165,0.08)]">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#6d89a6]">
                    Call intent
                  </p>
                  <p className="mt-3 text-3xl font-display font-semibold text-[#173456]">
                    {leads.filter((lead) => lead.leadType === "call_click").length}
                  </p>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="team" className="space-y-6">
              <AdminTeamManager
                canManageAdmins={currentAdmin?.role === "OWNER" || currentAdmin?.role === "ADMIN"}
                currentAdminRole={currentAdmin?.role ?? "REVIEWER"}
                onCountChange={setTeamAdminCount}
              />
            </TabsContent>
          </Tabs>
      </div>
    </AdminDashboardShell>
  );
}
