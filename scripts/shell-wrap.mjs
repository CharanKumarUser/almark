import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const filePath = path.join(path.dirname(fileURLToPath(import.meta.url)), "../src/views/AdminDashboard.tsx");
let c = fs.readFileSync(filePath, "utf8");

c = c.replace(
  `  if (isLoading) {
    return (
      <motion.div className="pb-16 pt-10 md:pt-12">
        <section className="container">
          <motion.div className="flex min-h-[40vh] items-center justify-center rounded-[1.9rem] border border-[#d8e8f3] bg-white shadow-[0_18px_44px_rgba(86,128,165,0.1)]">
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
      <motion.div className="flex h-screen items-center justify-center">
        <motion.div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-4 text-sm font-medium text-slate-700 shadow-sm">
          <LoaderCircle className="size-4 animate-spin text-blue-600" />
          Loading admin dashboard...
        </motion.div>
      </motion.div>
    );
  }`,
);

const returnIdx = c.indexOf('  return (\n    <div className="pb-16 pt-10 md:pt-12">');
const metricsIdx = c.indexOf('          <div className="grid shrink-0 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">');
if (returnIdx !== -1 && metricsIdx !== -1 && !c.includes("<AdminDashboardShell")) {
  const shell = `  return (
    <AdminDashboardShell
      activePanel={activePanel}
      onPanelChange={setActivePanel}
      navItems={adminPanelNav}
      currentTime={currentTime}
      currentAdmin={currentAdmin}
      onLogout={handleLogout}
      isLoggingOut={busyAction?.action === "logout"}
    >
      <motion.div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden">
          <motion.div className="grid shrink-0 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">`;
  c = c.slice(0, returnIdx) + shell + c.slice(metricsIdx);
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

fs.writeFileSync(filePath, c);
console.log("done", c.includes("AdminDashboardShell"));
