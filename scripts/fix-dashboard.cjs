const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "../src/views/AdminDashboard.tsx");
let content = fs.readFileSync(filePath, "utf8");
const lines = content.split("\n");

const metricLines = [
  "function DashboardMetricCard({ label, value, icon: Icon, accent }: MetricCardDefinition) {",
  "  return (",
  '    <motion.div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm transition hover:border-blue-200/80 hover:shadow-md">',
  "      <div",
  "        className={cn(",
  '          "flex size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm",',
  "          accent,",
  "        )}",
  "      >",
  '        <Icon className="size-5" />',
  "      </div>",
  '      <div className="min-w-0">',
  '        <p className="text-2xl font-semibold tabular-nums tracking-tight text-slate-900">{value}</p>',
  '        <p className="mt-0.5 truncate text-sm text-slate-500">{label}</p>',
  "      </div>",
  "    </div>",
  "  );",
  "}",
  "",
].map((l) => l.replace(/motion\.div/g, "div"));

lines.splice(269, 62, ...metricLines);
content = lines.join("\n");

content = content.replace(/canManageFeaturedOrDelete/g, "canDeleteListing");
content = content.replace(/onToggleFeatured=\{handleToggleFeatured\}\n\s*/g, "");
content = content.replace(/onToggleFeatured,\n/g, "");
content = content.replace(/onToggleFeatured: \(business: Business\) => void;\n/g, "");
content = content.replace(/"approve" \| "reject" \| "feature" \| "delete"/g, '"approve" | "reject" | "delete"');

content = content.replace(/            <th className="px-4 py-4">Featured<\/th>\n/, "");
content = content.replace(
  /\s*<td className="px-4 py-4">\s*\n\s*<span[\s\S]*?FEATURED[\s\S]*?<\/span>\s*\n\s*<\/td>\s*\n/,
  "",
);

content = content.replace(
  /\s*\{canDeleteListing\(currentAdminRole\) \? \(\s*\n\s*<Button[\s\S]*?Unfeature[\s\S]*?<\/Button>\s*\n\s*\) : null\}\s*\n/g,
  "",
);

content = content.replace(
  /\n  const featuredBusinesses = useMemo\([\s\S]*?\n  \);\n/,
  "\n",
);
content = content.replace(
  /\n  const handleToggleFeatured = \(business: Business\) => \{[\s\S]*?\n  \};\n/,
  "\n",
);
content = content.replace(
  /\s*\{\s*\n\s*label: "Featured Businesses",[\s\S]*?\},\n/,
  "",
);
content = content.replace(/featuredBusinesses\.length, /g, "");
content = content.replace(
  /\s*if \(activePanel === "featured"\) \{\s*\n\s*return approvedBusinesses;\s*\n\s*\}\s*\n\s*\n/,
  "\n",
);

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
if (quickStart !== -1) {
  const tabsStart = content.indexOf("          <Tabs", quickStart);
  if (tabsStart !== -1) content = content.slice(0, quickStart) + content.slice(tabsStart);
}

if (!content.includes("const adminPanelNav")) {
  const insert =
    `  const adminPanelNav = useMemo(
    () => [
      { value: "businesses" as const, label: "Businesses", icon: LayoutDashboard, count: businesses.length },
      { value: "leads" as const, label: "Leads", icon: Users, count: leads.length },
      { value: "queue" as const, label: "Review queue", icon: Filter, count: pendingBusinesses.length + rejectedBusinesses.length },
    ],
    [businesses.length, leads.length, pendingBusinesses.length, rejectedBusinesses.length],
  );

`;
  content = content.replace("  if (isLoading) {", insert + "  if (isLoading) {");
}

content = content.replace(
  `  if (isLoading) {
    return (
      <div className="pb-16 pt-10 md:pt-12">
        <section className="container">
          <motion.div className="flex min-h-[40vh] items-center justify-center rounded-[1.9rem] border border-[#d8e8f3] bg-white shadow-[0_18px_44px_rgba(86,128,165,0.1)]">
            <div className="flex items-center gap-3 rounded-full border border-[#d8e8f3] bg-white/90 px-5 py-3 text-sm font-semibold text-[#264567]">
              <LoaderCircle className="size-4 animate-spin text-primary" />
              Loading Allmark Control Center...
            </div>
          </div>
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
        </div>
      </div>
    );
  }`,
);

content = content.replace(/motion\.div/g, "div");

const oldReturn = `  return (
    <div className="pb-16 pt-10 md:pt-12">
      <section className="container">
        <div className="space-y-6">
          <div className="rounded-[1.95rem] border border-[#d8e8f3] bg-[linear-gradient(135deg,#f7fbff_0%,#ffffff_58%,#eefaf4_100%)] p-6 shadow-[0_18px_44px_rgba(86,128,165,0.1)] md:p-7">`;

const shellStart = `  return (
    <AdminDashboardShell
      activePanel={activePanel}
      onPanelChange={setActivePanel}
      navItems={adminPanelNav}
      currentTime={currentTime}
      currentAdmin={currentAdmin}
      onLogout={handleLogout}
      isLoggingOut={busyAction?.action === "logout"}
    >
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden">
          <div className="grid shrink-0 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">`;

if (content.includes(oldReturn)) {
  const headerEnd = content.indexOf('          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">');
  content = content.slice(0, content.indexOf(oldReturn)) + shellStart + content.slice(headerEnd);
}

content = content.replace(
  '          <motion.div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">',
  '          <div className="grid shrink-0 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">',
);
content = content.replace(
  '          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">',
  '          <div className="grid shrink-0 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">',
);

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

content = content.replace(
  '<TabsContent value="businesses" className="space-y-6">',
  '<TabsContent value="businesses" className="flex min-h-0 flex-1 flex-col overflow-hidden">',
);
content = content.replace(
  '<div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_380px]">',
  '<div className="grid min-h-0 flex-1 gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(320px,400px)]">',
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
  '<motion.div className="overflow-x-auto rounded-[1.4rem] border border-[#dbeaf6] bg-white">',
  '<div className="h-full overflow-y-auto rounded-xl border border-slate-200 bg-white">',
);
content = content.replace(
  '<div className="overflow-x-auto rounded-[1.4rem] border border-[#dbeaf6] bg-white">',
  '<div className="h-full overflow-y-auto rounded-xl border border-slate-200 bg-white">',
);
content = content.replace("min-w-[980px] w-full", "w-full table-fixed");

content = content.replace(
  `<BusinessDetailPane
                  business={selectedBusiness}
                  rejectionReason={rejectionReason}
                  onChangeRejectionReason={setRejectionReason}
                  onApprove={handleApproveBusiness}
                  onReject={handleRejectBusiness}
                  onDelete={handleDeleteBusiness}
                  busyAction={busyAction}
                  currentAdminRole={currentAdmin?.role}
                />`,
  `<AdminBusinessDetailPane
                  business={selectedBusiness}
                  rejectionReason={rejectionReason}
                  onChangeRejectionReason={setRejectionReason}
                  onApprove={handleApproveBusiness}
                  onReject={handleRejectBusiness}
                  onDelete={handleDeleteBusiness}
                  busyAction={busyAction}
                  currentAdminRole={currentAdmin?.role}
                  dateFormatter={dashboardDateFormatter}
                />`,
);

content = content.replace(
  `                <BusinessDetailPane`,
  `                <div className="min-h-0 overflow-y-auto">\n                <AdminBusinessDetailPane`,
);
content = content.replace(/onToggleFeatured[\s\S]*?currentAdminRole=\{currentAdmin\?\.role\}\n                \/>/g, (m) => {
  if (m.includes("AdminBusinessDetailPane")) return m;
  return m.replace(/onToggleFeatured=\{handleToggleFeatured\}\n\s*/, "");
});

// metrics without description
content = content.replace(/        description: "[^"]+",\n        icon:/g, "        icon:");
content = content.replace(/label: "Total Businesses"/g, 'label: "Total businesses"');
content = content.replace(/label: "Live Listings"/g, 'label: "Live listings"');
content = content.replace(/label: "Pending Listings"/g, 'label: "Pending review"');
content = content.replace(/label: "Total Leads"/g, 'label: "Total leads"');
content = content.replace(/label: "Today's Leads"/g, 'label: "Leads today"');
content = content.replace(/accent: "from-\[#4b86f6\][^"]+"/g, 'accent: "from-blue-500 to-indigo-600"');
content = content.replace(/accent: "from-\[#35b35d\][^"]+"/g, 'accent: "from-emerald-500 to-teal-600"');
content = content.replace(/accent: "from-\[#f5b21d\][^"]+"/g, 'accent: "from-amber-400 to-orange-500"');
content = content.replace(/accent: "from-\[#8067ff\][^"]+"/g, 'accent: "from-violet-500 to-purple-600"');

content = content.replace(
  '            className="space-y-6"',
  '            className="flex min-h-0 flex-1 flex-col overflow-hidden"',
);

// fix businesses tab closing div
content = content.replace(
  /currentAdminRole=\{currentAdmin\?\.role\}\n                  dateFormatter=\{dashboardDateFormatter\}\n                \/>\n              <\/motion.div>\n            <\/TabsContent value="businesses">/,
  'currentAdminRole={currentAdmin?.role}\n                  dateFormatter={dashboardDateFormatter}\n                />\n                </div>\n              </div>\n            </TabsContent>',
);

content = content.replace(/motion\.div/g, "motion.div");

fs.writeFileSync(filePath, content);
console.log("fixed");
