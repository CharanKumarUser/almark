const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "../src/views/AdminDashboard.tsx");
const lines = fs.readFileSync(filePath, "utf8").split("\n");

// Remove QuickActionCard (lines 313-345) and BusinessDetailPane (557-852)
lines.splice(556, 296);
lines.splice(312, 33);

let content = lines.join("\n");

content = content.replace(
  `import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";`,
  `import { AdminBusinessDetailPane } from "@/src/components/admin/AdminBusinessDetailPane";
import { AdminDashboardShell } from "@/src/components/admin/AdminDashboardShell";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent } from "@/components/ui/tabs";`,
);

content = content.replace(
  "type AdminPanel = \"businesses\" | \"leads\" | \"featured\" | \"queue\";",
  "type AdminPanel = \"businesses\" | \"leads\" | \"queue\";",
);

content = content.replace(
  `interface MetricCardDefinition {
  label: string;
  value: number;
  description: string;
  icon: ElementType;
  accent: string;
}`,
  `interface MetricCardDefinition {
  label: string;
  value: number;
  icon: ElementType;
  accent: string;
}`,
);

content = content.replace(
  /function DashboardMetricCard\([\s\S]*?\n\}\n\nfunction EmptyState/,
  `function DashboardMetricCard({ label, value, icon: Icon, accent }: MetricCardDefinition) {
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

function EmptyState`,
);

content = content.replace(/function canManageFeaturedOrDelete/g, "function canDeleteListing");
content = content.replace(/canManageFeaturedOrDelete/g, "canDeleteListing");

content = content.replace(
  `  if ((right.featured ? 1 : 0) !== (left.featured ? 1 : 0)) {
    return Number(right.featured) - Number(left.featured);
  }

  `,
  "",
);

content = content.replace(
  `function BusinessTable({
  businesses,
  selectedBusinessId,
  busyAction,
  currentAdminRole,
  onSelect,
  onApprove,
  onReject,
  onToggleFeatured,
  onDelete,
}: {
  businesses: Business[];
  selectedBusinessId: number | null;
  busyAction:
    | {
        businessId: number;
        action: "approve" | "reject" | "feature" | "delete" | "logout";
      }
    | null;
  currentAdminRole: AdminRole | null | undefined;
  onSelect: (businessId: number) => void;
  onApprove: (business: Business) => void;
  onReject: (business: Business) => void;
  onToggleFeatured: (business: Business) => void;
  onDelete: (business: Business) => void;
}) {
  return (
    <div className="overflow-x-auto rounded-[1.4rem] border border-[#dbeaf6] bg-white">
      <table className="min-w-[980px] w-full border-collapse">`,
  `function BusinessTable({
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
    <div className="h-full overflow-y-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full table-fixed border-collapse">`,
);

content = content.replace('            <th className="px-4 py-4">Featured</th>\n', "");

content = content.replace(
  /\s*<td className="px-4 py-4">\s*\n\s*<span[\s\S]*?FEATURED[\s\S]*?STANDARD[\s\S]*?<\/span>\s*\n\s*<\/td>\s*\n/,
  "\n",
);

content = content.replace(
  /\s*\{canDeleteListing\(currentAdminRole\) \? \(\s*\n\s*<Button[\s\S]*?Unfeature[\s\S]*?<\/Button>\s*\n\s*\) : null\}\s*\n/,
  "",
);

content = content.replace(/onToggleFeatured=\{handleToggleFeatured\}\n\s*/g, "");

content = content.replace(
  /\n  const featuredBusinesses = useMemo\([\s\S]*?\n  \);\n/,
  "\n",
);

content = content.replace(
  /\s*\{\s*\n\s*label: "Featured Businesses",[\s\S]*?\},\n/,
  "",
);

content = content.replace(/        description: "[^"]+",\n/g, "");
content = content.replace(/featuredBusinesses\.length, /g, "");

content = content.replace(
  /\s*if \(activePanel === "featured"\) \{\s*\n\s*return approvedBusinesses;\s*\n\s*\}\s*\n\s*\n/,
  "\n",
);

content = content.replace(
  /\n  const handleToggleFeatured = \(business: Business\) => \{[\s\S]*?\n  \};\n/,
  "\n",
);

content = content.replace(/"approve" \| "reject" \| "feature" \| "delete"/g, '"approve" | "reject" | "delete"');

const fStart = content.indexOf('<TabsContent value="featured"');
const qStart = content.indexOf('<TabsContent value="queue"');
if (fStart !== -1 && qStart !== -1) {
  content = content.slice(0, fStart) + content.slice(qStart);
}

const tlStart = content.indexOf("<TabsList");
if (tlStart !== -1) {
  const tlEnd = content.indexOf("</TabsList>") + "</TabsList>".length;
  content = content.slice(0, tlStart) + content.slice(tlEnd + 1);
}

const quickStart = content.indexOf('          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">');
const tabsStart = content.indexOf("          <Tabs", quickStart);
if (quickStart !== -1 && tabsStart !== -1) {
  content = content.slice(0, quickStart) + content.slice(tabsStart);
}

if (!content.includes("const adminPanelNav")) {
  content = content.replace(
    "  if (isLoading) {",
    `  const adminPanelNav = useMemo(
    () => [
      { value: "businesses" as const, label: "Businesses", icon: LayoutDashboard, count: businesses.length },
      { value: "leads" as const, label: "Leads", icon: Users, count: leads.length },
      { value: "queue" as const, label: "Review queue", icon: Filter, count: pendingBusinesses.length + rejectedBusinesses.length },
    ],
    [businesses.length, leads.length, pendingBusinesses.length, rejectedBusinesses.length],
  );

  if (isLoading) {`,
  );
}

content = content.replace(
  `  if (isLoading) {
    return (
      <div className="pb-16 pt-10 md:pt-12">
        <section className="container">
          <div className="flex min-h-[40vh] items-center justify-center rounded-[1.9rem] border border-[#d8e8f3] bg-white shadow-[0_18px_44px_rgba(86,128,165,0.1)]">
            <motion.div className="flex items-center gap-3 rounded-full border border-[#d8e8f3] bg-white/90 px-5 py-3 text-sm font-semibold text-[#264567]">
              <LoaderCircle className="size-4 animate-spin text-primary" />
              Loading Allmark Control Center...
            </motion.div>
          </motion.div>
        </section>
      </motion.div>
    );
  }`,
  `  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-4 text-sm font-medium text-slate-700 shadow-sm">
          <LoaderCircle className="size-4 animate-spin text-blue-600" />
          Loading admin dashboard...
        </motion.div>
      </motion.div>
    );
  }`,
);

// Fix loading replace if file still has div-based loader
content = content.replace(
  `  if (isLoading) {
    return (
      <div className="pb-16 pt-10 md:pt-12">
        <section className="container">
          <div className="flex min-h-[40vh] items-center justify-center rounded-[1.9rem] border border-[#d8e8f3] bg-white shadow-[0_18px_44px_rgba(86,128,165,0.1)]">
            <motion.div className="flex items-center gap-3 rounded-full border border-[#d8e8f3] bg-white/90 px-5 py-3 text-sm font-semibold text-[#264567]">
              <LoaderCircle className="size-4 animate-spin text-primary" />
              Loading Allmark Control Center...
            </motion.div>
          </motion.div>
        </section>
      </motion.div>
    );
  }`,
  `  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <motion.div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-4 text-sm font-medium text-slate-700 shadow-sm">
          <LoaderCircle className="size-4 animate-spin text-blue-600" />
          Loading admin dashboard...
        </motion.div>
      </motion.div>
    );
  }`,
);

const oldHeader = `  return (
    <div className="pb-16 pt-10 md:pt-12">
      <section className="container">
        <div className="space-y-6">
          <div className="rounded-[1.95rem] border border-[#d8e8f3] bg-[linear-gradient(135deg,#f7fbff_0%,#ffffff_58%,#eefaf4_100%)] p-6 shadow-[0_18px_44px_rgba(86,128,165,0.1)] md:p-7">`;

const metricsGrid = '          <motion.div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">';
const metricsGridAlt = '          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">';

const shellOpen = `  return (
    <AdminDashboardShell
      activePanel={activePanel}
      onPanelChange={setActivePanel}
      navItems={adminPanelNav}
      currentTime={currentTime}
      currentAdmin={currentAdmin}
      onLogout={handleLogout}
      isLoggingOut={busyAction?.action === "logout"}
    >
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden">`;

let metricsIdx = content.indexOf(metricsGrid);
if (metricsIdx === -1) metricsIdx = content.indexOf(metricsGridAlt);

if (content.includes(oldHeader) && metricsIdx !== -1) {
  content = content.slice(0, content.indexOf(oldHeader)) + shellOpen + content.slice(metricsIdx);
}

content = content.replace(metricsGrid, '          <div className="grid shrink-0 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">');
content = content.replace(metricsGridAlt, '          <motion.div className="grid shrink-0 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">');

content = content.replace(
  `        </div>
      </section>
    </div>
  );
}`,
  `      </div>
    </AdminDashboardShell>
  );
}`,
);

content = content.replace('            className="space-y-6"', '            className="flex min-h-0 flex-1 flex-col overflow-hidden"');

content = content.replace(
  '<TabsContent value="businesses" className="space-y-6">',
  '<TabsContent value="businesses" className="flex min-h-0 flex-1 flex-col overflow-hidden">',
);

content = content.replace(
  '<div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_380px]">',
  '<div className="grid min-h-0 flex-1 gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(320px,400px)]">',
);

content = content.replace(
  '                <motion.div className="rounded-[1.8rem] border border-[#d8e8f3] bg-white/92 p-5 shadow-[0_18px_40px_rgba(86,128,165,0.1)]">',
  '                <div className="flex min-h-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">',
);
content = content.replace(
  '                <div className="rounded-[1.8rem] border border-[#d8e8f3] bg-white/92 p-5 shadow-[0_18px_40px_rgba(86,128,165,0.1)]">',
  '                <div className="flex min-h-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">',
);

content = content.replace(
  `                      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#6d89a6]">
                        Business Moderation
                      </p>
                      <h2 className="mt-2 text-2xl font-display font-semibold text-[#173456]">
                        Every listing in one workspace
                      </h2>
                      <p className="mt-2 max-w-2xl text-sm leading-7 text-[#607fa1]">
                        Review core listing data, adjust visibility, and keep categories, locations,
                        and quality signals in shape.
                      </p>`,
  `                      <h2 className="text-lg font-semibold text-slate-900">All listings</h2>
                      <p className="mt-1 text-sm text-slate-500">Approve, reject, or delete businesses.</p>`,
);

content = content.replace('                  <div className="mt-5">', '                  <div className="mt-4 min-h-0 flex-1 overflow-hidden">');

content = content.replace(
  `<BusinessDetailPane
                  business={selectedBusiness}`,
  `<div className="min-h-0 overflow-y-auto">
                <AdminBusinessDetailPane
                  business={selectedBusiness}`,
);

content = content.replace(
  `<BusinessDetailPane
                    business={selectedBusiness}`,
  `<motion.div className="min-h-0 overflow-y-auto">
                  <AdminBusinessDetailPane
                    business={selectedBusiness}`,
);

content = content.replace(
  /currentAdminRole=\{currentAdmin\?\.role\}\n                \/>\n              <\/div>\n            <\/TabsContent>\n\n            <TabsContent value="queue"/,
  `currentAdminRole={currentAdmin?.role}
                  dateFormatter={dashboardDateFormatter}
                />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="queue"`,
);

content = content.replace(
  /currentAdminRole=\{currentAdmin\?\.role\}\n                  \/>\n                <\/div>\n              <\/div>\n            <\/TabsContent>\n\n            <TabsContent value="leads"/,
  `currentAdminRole={currentAdmin?.role}
                    dateFormatter={dashboardDateFormatter}
                  />
                </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="leads"`,
);

content = content.replace(/motion\.div/g, "div");

fs.writeFileSync(filePath, content);
console.log("applied admin shell");
