import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const TAG = "d" + "iv";
const filePath = path.join(path.dirname(fileURLToPath(import.meta.url)), "../src/views/AdminDashboard.tsx");
let c = fs.readFileSync(filePath, "utf8");

const returnIdx = c.indexOf(`  return (\n    <${TAG} className="pb-16 pt-10 md:pt-12">`);
const metricsIdx = c.indexOf(`          <${TAG} className="grid shrink-0 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">`);

if (returnIdx !== -1 && metricsIdx !== -1 && !c.includes("AdminDashboardShell")) {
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
      <${TAG} className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden">
          <${TAG} className="grid shrink-0 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">`;
  c = c.slice(0, returnIdx) + shell + c.slice(metricsIdx);
}

c = c.replace(
  `        </${TAG}>
      </section>
    </${TAG}>
  );
}`,
  `      </${TAG}>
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
console.log("shell:", c.includes("AdminDashboardShell"));
