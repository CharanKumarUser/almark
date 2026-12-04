import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const filePath = path.join(path.dirname(fileURLToPath(import.meta.url)), "../src/views/AdminDashboard.tsx");
let c = fs.readFileSync(filePath, "utf8");

c = c.replace(
  /function DashboardMetricCard\([\s\S]*?\n\}\n\n\nfunction EmptyState/,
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
      </motion.div>
      <motion.div className="min-w-0">
        <p className="text-2xl font-semibold tabular-nums tracking-tight text-slate-900">{value}</p>
        <p className="mt-0.5 truncate text-sm text-slate-500">{label}</p>
      </motion.div>
    </motion.div>
  );
}

function EmptyState`,
);

c = c.replace(/  onToggleFeatured,\n  onDelete,/g, "  onDelete,");
c = c.replace(/  onToggleFeatured: \(business: Business\) => void;\n  onDelete:/g, "  onDelete:");
c = c.replace(
  `<div className="overflow-x-auto rounded-[1.4rem] border border-[#dbeaf6] bg-white">
      <table className="min-w-[980px] w-full border-collapse">`,
  `<motion.div className="h-full overflow-y-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full table-fixed border-collapse">`,
);
c = c.replace('            <th className="px-4 py-4">Featured</th>\n', "");
c = c.replace(
  `                </td>
                <td className="px-4 py-4 text-sm text-[#607fa1]">
                  {formatBusinessDate(business.createdAt)}`,
  `                </td>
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
                  {formatBusinessDate(business.createdAt)}`,
);
c = c.replace(/onToggleFeatured=\{handleToggleFeatured\}\n\s*/g, "");

c = c.replace(
  /<BusinessDetailPane([\s\S]*?)currentAdminRole=\{currentAdmin\?\.role\}\n\s*\/>/g,
  (m) =>
    `<motion.div className="min-h-0 overflow-y-auto">
                <AdminBusinessDetailPane${m
      .slice("<BusinessDetailPane".length)
      .replace(/onToggleFeatured=\{handleToggleFeatured\}\n\s*/g, "")}\n                  dateFormatter={dashboardDateFormatter}
                />
              </motion.div>`,
);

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
      <motion.div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden">`;

const returnIdx = c.indexOf('  return (\n    <div className="pb-16 pt-10 md:pt-12">');
const metricsIdx = c.indexOf('          <div className="grid shrink-0 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">');
if (returnIdx !== -1 && metricsIdx !== -1) {
  c = c.slice(0, returnIdx) + shellOpen + c.slice(metricsIdx);
}

c = c.replace(
  `        </div>
      </section>
    </div>
  );
}`,
  `      </motion.div>
    </AdminDashboardShell>
  );
}`,
);

c = c.replace(
  `  if (isLoading) {
    return (
      <div className="pb-16 pt-10 md:pt-12">
        <section className="container">
          <div className="flex min-h-[40vh] items-center justify-center rounded-[1.9rem] border border-[#d8e8f3] bg-white shadow-[0_18px_44px_rgba(86,128,165,0.1)]">
            <div className="flex items-center gap-3 rounded-full border border-[#d8e8f3] bg-white/90 px-5 py-3 text-sm font-semibold text-[#264567]">
              <LoaderCircle className="size-4 animate-spin text-primary" />
              Loading Allmark Control Center...
            </div>
          </div>
        </section>
      </div>
    );
  }`,
  `  if (isLoading) {
    return (
      <motion.div className="flex h-screen items-center justify-center">
        <motion.div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-4 text-sm font-medium text-slate-700 shadow-sm">
          <LoaderCircle className="size-4 animate-spin text-blue-600" />
          Loading admin dashboard...
        </motion.div>
      </motion.div>
    );
  }`,
);

c = c.replace(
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

c = c.replace(
  /currentAdminRole=\{currentAdmin\?\.role\}\n                  dateFormatter=\{dashboardDateFormatter\}\n                \/>\n              <\/div>\n            <\/TabsContent>\n\n            <TabsContent value="queue"/,
  `currentAdminRole={currentAdmin?.role}
                  dateFormatter={dashboardDateFormatter}
                />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="queue"`,
);

c = c.replace(/motion\.div/g, "div");

fs.writeFileSync(filePath, c);
console.log("patched");
