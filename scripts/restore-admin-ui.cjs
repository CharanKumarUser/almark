const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "../src/views/AdminDashboard.tsx");
let content = fs.readFileSync(filePath, "utf8");

// Remove featured businesses metric block
content = content.replace(
  /\n  const featuredBusinesses = useMemo\([\s\S]*?\n  \);\n/,
  "\n",
);
content = content.replace(
  /\s*\{\s*\n\s*label: "Featured Businesses",[\s\S]*?\},\n/,
  "",
);
content = content.replace(/        description: "[^"]+",\n/g, "");

// Remove handleToggleFeatured
content = content.replace(
  /\n  const handleToggleFeatured = \(business: Business\) => \{[\s\S]*?\n  \};\n/,
  "\n",
);
content = content.replace(/onToggleFeatured=\{handleToggleFeatured\}\n\s*/g, "");

// BusinessTable props
content = content.replace(/  onToggleFeatured,\n/g, "");
content = content.replace(/  onToggleFeatured: \(business: Business\) => void;\n/g, "");

// Fix corrupted table row: add status column
content = content.replace(
  `                </td>                <td className="px-4 py-4 text-sm text-[#607fa1]">
                  {formatBusinessDate(business.createdAt)}
                </td>`,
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
                  {formatBusinessDate(business.createdAt)}
                </td>`,
);

// Remove Business column for narrower table (matches reference UI)
content = content.replace('            <th className="px-4 py-4">Business</th>\n', "");
content = content.replace(
  /\s*<td className="px-4 py-4">\s*\n\s*<div className="flex flex-col gap-1\.5">\s*\n\s*<p className="font-semibold text-\[#173456\]">\{business\.name\}<\/p>[\s\S]*?<\/td>\s*\n/,
  "",
);

// Loading state
content = content.replace(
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
      <div className="flex h-screen items-center justify-center">
        <motion.div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-4 text-sm font-medium text-slate-700 shadow-sm">
          <LoaderCircle className="size-4 animate-spin text-blue-600" />
          Loading admin dashboard...
        </motion.div>
      </motion.div>
    );
  }`.replace(/motion\.div/g, "div"),
);

content = content.replace(/motion\.div/g, "div");

// Replace old page wrapper with AdminDashboardShell
const returnStart = content.indexOf("  return (\n    <div className=\"pb-16 pt-10 md:pt-12\">");
const metricsStart = content.indexOf('          <div className="grid shrink-0 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">');
if (returnStart !== -1 && metricsStart !== -1) {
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
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden">
          <div className="grid shrink-0 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">`;
  content = content.slice(0, returnStart) + shellOpen + content.slice(metricsStart + '          <div className="grid shrink-0 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">'.length);
}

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

// Businesses tab header + layout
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

// Fix missing grid closing div on businesses tab
content = content.replace(
  /currentAdminRole=\{currentAdmin\?\.role\}\n\s*\/>[\s\n]*<\/div>\n            <\/TabsContent>\n\n            <TabsContent value="queue"/,
  `currentAdminRole={currentAdmin?.role}
                  dateFormatter={dashboardDateFormatter}
                />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="queue"`,
);

// Fix AdminBusinessDetailPane without dateFormatter
content = content.replace(
  `<AdminBusinessDetailPane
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
  `<div className="min-h-0 overflow-y-auto">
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
                </div>`,
);

fs.writeFileSync(filePath, content);
console.log("restored");
