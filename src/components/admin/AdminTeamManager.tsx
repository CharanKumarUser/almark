"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  ShieldAlert,
  ShieldCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type {
  ManagedAdminAccount,
  ManagedAdminAssignableRole,
  ManagedAdminRole,
} from "@/src/lib/admin-managed-users";
import {
  ADMIN_PANELS,
  getDefaultPanelsForAdminRole,
  type AdminPanel,
} from "@/src/lib/admin-panels";

interface CreateManagedAdminForm {
  displayName: string;
  username: string;
  email: string;
  password: string;
  role: ManagedAdminAssignableRole | "OWNER";
  allowedPanels: AdminPanel[];
}

interface AdminTeamManagerProps {
  canManageAdmins: boolean;
  currentAdminRole: ManagedAdminRole;
  onCountChange?: (count: number) => void;
}

const panelLabels: Record<AdminPanel, string> = {
  businesses: "Businesses",
  queue: "Review queue",
  leads: "Leads",
  team: "Admin team",
};

const initialCreateForm: CreateManagedAdminForm = {
  displayName: "",
  username: "",
  email: "",
  password: "",
  role: "ADMIN",
  allowedPanels: getDefaultPanelsForAdminRole("ADMIN"),
};

function EmptyState({
  title,
  description,
  tone = "neutral",
}: {
  title: string;
  description: string;
  tone?: "neutral" | "alert";
}) {
  return (
    <div
      className={cn(
        "rounded-[1.5rem] border border-dashed px-6 py-12 text-center",
        tone === "alert"
          ? "border-rose-200 bg-rose-50/60 text-rose-700"
          : "border-slate-200 bg-slate-50/80 text-slate-500",
      )}
    >
      <div className="mx-auto flex size-14 items-center justify-center rounded-full border border-white/80 bg-white/88 shadow-[0_12px_26px_rgba(86,128,165,0.08)]">
        {tone === "alert" ? (
          <ShieldAlert className="size-6 text-rose-500" />
        ) : (
          <Users className="size-6 text-[#4b86f6]" />
        )}
      </div>
      <h3 className="mt-5 text-xl font-display font-semibold text-[#173456]">{title}</h3>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-current">{description}</p>
    </div>
  );
}

export function AdminTeamManager({
  canManageAdmins,
  currentAdminRole,
  onCountChange,
}: AdminTeamManagerProps) {
  const [admins, setAdmins] = useState<ManagedAdminAccount[]>([]);
  const [createForm, setCreateForm] = useState<CreateManagedAdminForm>(initialCreateForm);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [busyAdminId, setBusyAdminId] = useState<string | null>(null);
  const [showCreatePassword, setShowCreatePassword] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadAdmins = async () => {
      setIsLoading(true);
      setFeedback(null);

      try {
        const response = await fetch("/api/admin/users", {
          method: "GET",
          cache: "no-store",
        });
        const payload = (await response.json().catch(() => null)) as
          | {
              admins?: ManagedAdminAccount[];
              message?: unknown;
            }
          | null;

        if (!response.ok) {
          throw new Error(
            typeof payload?.message === "string"
              ? payload.message
              : "We couldn't load managed admin accounts right now.",
          );
        }

        if (isMounted) {
          const nextAdmins = Array.isArray(payload?.admins) ? payload.admins : [];
          setAdmins(nextAdmins);
          onCountChange?.(nextAdmins.length);
        }
      } catch (error) {
        if (isMounted) {
          setAdmins([]);
          onCountChange?.(0);
          setFeedback({
            tone: "error",
            message:
              error instanceof Error
                ? error.message
                : "We couldn't load managed admin accounts right now.",
          });
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void loadAdmins();

    return () => {
      isMounted = false;
    };
  }, [onCountChange]);

  useEffect(() => {
    onCountChange?.(admins.length);
  }, [admins.length, onCountChange]);

  const activeAdmins = useMemo(
    () => admins.filter((admin) => admin.isActive).length,
    [admins],
  );
  const canAssignOwnerRole = currentAdminRole === "OWNER";

  const handleCreatePanelToggle = (panel: AdminPanel) => {
    setCreateForm((current) => {
      const nextPanels = current.allowedPanels.includes(panel)
        ? current.allowedPanels.filter((value) => value !== panel)
        : [...current.allowedPanels, panel];

      return {
        ...current,
        allowedPanels: ADMIN_PANELS.filter((value) => nextPanels.includes(value)),
      };
    });
  };

  const handleCreateRoleChange = (role: CreateManagedAdminForm["role"]) => {
    setCreateForm((current) => {
      const defaultPanels = getDefaultPanelsForAdminRole(role);
      const nextPanels = current.allowedPanels.filter((panel) => defaultPanels.includes(panel));

      return {
        ...current,
        role,
        allowedPanels: nextPanels.length > 0 ? nextPanels : defaultPanels,
      };
    });
  };

  const handleCreateManagedAdmin = async () => {
    setIsCreating(true);
    setFeedback(null);

    try {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(createForm),
      });
      const payload = (await response.json().catch(() => null)) as
        | {
            admin?: ManagedAdminAccount;
            message?: unknown;
          }
        | null;

      if (!response.ok || !payload?.admin) {
        throw new Error(
          typeof payload?.message === "string"
            ? payload.message
            : "We couldn't create that managed admin account right now.",
        );
      }

      setAdmins((current) => [payload.admin!, ...current]);
      setCreateForm({
        ...initialCreateForm,
        allowedPanels: getDefaultPanelsForAdminRole("ADMIN"),
      });
      setFeedback({
        tone: "success",
        message: `Managed admin ${payload.admin.username} created successfully.`,
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message:
          error instanceof Error
            ? error.message
            : "We couldn't create that managed admin account right now.",
      });
    } finally {
      setIsCreating(false);
    }
  };

  const updateAdminLocally = (id: string, updates: Partial<ManagedAdminAccount>) => {
    setAdmins((current) =>
      current.map((admin) => (admin.id === id ? { ...admin, ...updates } : admin)),
    );
  };

  const handleAdminPanelToggle = (id: string, panel: AdminPanel) => {
    setAdmins((current) =>
      current.map((admin) => {
        if (admin.id !== id) {
          return admin;
        }

        const nextPanels = admin.allowedPanels.includes(panel)
          ? admin.allowedPanels.filter((value) => value !== panel)
          : [...admin.allowedPanels, panel];

        return {
          ...admin,
          allowedPanels: ADMIN_PANELS.filter((value) => nextPanels.includes(value)),
        };
      }),
    );
  };

  const handleRoleChange = (id: string, role: ManagedAdminRole) => {
    setAdmins((current) =>
      current.map((admin) => {
        if (admin.id !== id) {
          return admin;
        }

        const defaultPanels = getDefaultPanelsForAdminRole(role);
        const nextPanels = admin.allowedPanels.filter((panel) => defaultPanels.includes(panel));

        return {
          ...admin,
          role,
          allowedPanels: nextPanels.length > 0 ? nextPanels : defaultPanels,
        };
      }),
    );
  };

  const handleSaveAdmin = async (admin: ManagedAdminAccount) => {
    setBusyAdminId(admin.id);
    setFeedback(null);

    try {
      const response = await fetch(`/api/admin/users/${admin.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          displayName: admin.displayName,
          username: admin.username,
          email: admin.email,
          role: admin.role,
          allowedPanels: admin.allowedPanels,
          isActive: admin.isActive,
        }),
      });
      const payload = (await response.json().catch(() => null)) as
        | {
            admin?: ManagedAdminAccount;
            message?: unknown;
          }
        | null;

      if (!response.ok || !payload?.admin) {
        throw new Error(
          typeof payload?.message === "string"
            ? payload.message
            : "We couldn't update that managed admin account right now.",
        );
      }

      updateAdminLocally(admin.id, payload.admin);
      setFeedback({
        tone: "success",
        message: `${payload.admin.username} access updated successfully.`,
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message:
          error instanceof Error
            ? error.message
            : "We couldn't update that managed admin account right now.",
      });
    } finally {
      setBusyAdminId(null);
    }
  };

  const handlePasswordReset = async (admin: ManagedAdminAccount) => {
    const nextPassword = window.prompt(
      `Set a new password for ${admin.username}`,
      "",
    );

    if (nextPassword === null) {
      return;
    }

    setBusyAdminId(admin.id);
    setFeedback(null);

    try {
      const response = await fetch(`/api/admin/users/${admin.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          password: nextPassword,
        }),
      });
      const payload = (await response.json().catch(() => null)) as
        | {
            admin?: ManagedAdminAccount;
            message?: unknown;
          }
        | null;

      if (!response.ok || !payload?.admin) {
        throw new Error(
          typeof payload?.message === "string"
            ? payload.message
            : "We couldn't reset that admin password right now.",
        );
      }

      updateAdminLocally(admin.id, payload.admin);
      setFeedback({
        tone: "success",
        message: `Password updated for ${payload.admin.username}.`,
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message:
          error instanceof Error
            ? error.message
            : "We couldn't reset that admin password right now.",
      });
    } finally {
      setBusyAdminId(null);
    }
  };

  if (!canManageAdmins) {
    return (
      <EmptyState
        title="Admin team access is restricted"
        description="Only owner and admin accounts can create managed admin usernames or change dashboard tab access."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-[1.8rem] border border-[#d8e8f3] bg-white/92 p-5 shadow-[0_18px_40px_rgba(86,128,165,0.1)]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#6d89a6]">
              Admin Team
            </p>
            <h2 className="mt-2 text-2xl font-display font-semibold text-[#173456]">
              Create managed admin usernames and tab-specific dashboard access
            </h2>
            <p className="mt-2 text-sm leading-7 text-[#607fa1]">
              Managed admin accounts are the single source of truth for dashboard access. Each
              username only sees the tabs you allow here, and the first allowed tab opens
              immediately after login.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-[1.2rem] border border-[#d8e8f3] bg-[#f8fbff] px-4 py-3">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#6d89a6]">
                Managed admins
              </p>
              <p className="mt-2 text-2xl font-semibold text-[#173456]">{admins.length}</p>
            </div>
            <div className="rounded-[1.2rem] border border-emerald-200 bg-emerald-50 px-4 py-3">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
                Active now
              </p>
              <p className="mt-2 text-2xl font-semibold text-emerald-800">{activeAdmins}</p>
            </div>
          </div>
        </div>

        {feedback ? (
          <div
            className={cn(
              "mt-5 rounded-[1.2rem] px-4 py-3 text-sm",
              feedback.tone === "success"
                ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border border-rose-200 bg-rose-50 text-rose-700",
            )}
          >
            {feedback.message}
          </div>
        ) : null}

        <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div className="rounded-[1.5rem] border border-[#d8e8f3] bg-[#f8fbff] p-5">
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-2xl bg-white text-[#4b86f6] shadow-sm">
                <UserPlus className="size-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#173456]">Create managed admin</p>
                <p className="text-xs text-[#607fa1]">
                  Create a username/password pair and choose visible tabs.
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-4">
              <Input
                value={createForm.displayName}
                onChange={(event) =>
                  setCreateForm((current) => ({ ...current, displayName: event.target.value }))
                }
                placeholder="Display name"
                className="h-11 rounded-2xl bg-white"
              />
              <Input
                value={createForm.username}
                onChange={(event) =>
                  setCreateForm((current) => ({ ...current, username: event.target.value }))
                }
                placeholder="username"
                className="h-11 rounded-2xl bg-white"
              />
              <Input
                value={createForm.email}
                onChange={(event) =>
                  setCreateForm((current) => ({ ...current, email: event.target.value }))
                }
                placeholder="Email (optional)"
                className="h-11 rounded-2xl bg-white"
              />
              <div className="relative">
                <Input
                  type={showCreatePassword ? "text" : "password"}
                  value={createForm.password}
                  onChange={(event) =>
                    setCreateForm((current) => ({ ...current, password: event.target.value }))
                  }
                  placeholder="Password"
                  className="h-11 rounded-2xl bg-white pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowCreatePassword((current) => !current)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6f88a3]"
                  aria-label={showCreatePassword ? "Hide password" : "Show password"}
                >
                  {showCreatePassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>

              <select
                value={createForm.role}
                onChange={(event) =>
                  handleCreateRoleChange(event.target.value as CreateManagedAdminForm["role"])
                }
                className="h-11 rounded-2xl border border-input bg-white px-4 text-sm outline-none"
              >
                {canAssignOwnerRole ? <option value="OWNER">OWNER</option> : null}
                <option value="ADMIN">ADMIN</option>
                <option value="REVIEWER">REVIEWER</option>
              </select>

              <div className="rounded-[1.2rem] border border-[#d8e8f3] bg-white px-4 py-4">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#6d89a6]">
                  Allowed tabs
                </p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {ADMIN_PANELS.map((panel) => {
                    const teamPanelDisabled =
                                  panel === "team" && createForm.role === "REVIEWER";

                    return (
                      <label
                        key={panel}
                        className={cn(
                          "flex items-center gap-3 rounded-2xl border px-3 py-3 text-sm font-medium",
                          teamPanelDisabled
                            ? "border-slate-200 bg-slate-50 text-slate-400"
                            : "border-[#d8e8f3] bg-[#f8fbff] text-[#244970]",
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={createForm.allowedPanels.includes(panel)}
                          onChange={() => handleCreatePanelToggle(panel)}
                          disabled={teamPanelDisabled}
                          className="size-4 rounded border-slate-300"
                        />
                        {panelLabels[panel]}
                      </label>
                    );
                  })}
                </div>
              </div>

              <Button
                type="button"
                onClick={handleCreateManagedAdmin}
                disabled={isCreating}
                className="rounded-full border-0 bg-[linear-gradient(135deg,#4b86f6_0%,#35b35d_64%,#f5b21d_100%)] text-white shadow-[0_16px_28px_-18px_rgba(75,135,246,0.58)] hover:brightness-[0.98]"
              >
                {isCreating ? (
                  <>
                    <LoaderCircle className="size-4 animate-spin" />
                    Creating admin...
                  </>
                ) : (
                  <>
                    <UserPlus className="size-4" />
                    Create managed admin
                  </>
                )}
              </Button>
            </div>
          </div>

          <div className="rounded-[1.5rem] border border-[#d8e8f3] bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-2xl bg-[#edf6ff] text-[#4b86f6]">
                <ShieldCheck className="size-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#173456]">Existing managed admins</p>
                <p className="text-xs text-[#607fa1]">
                  Update role, tabs, status, or reset a password without touching Supabase Auth.
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-32 animate-pulse rounded-[1.35rem] border border-[#e1edf5] bg-[#fbfdff]"
                  />
                ))
              ) : admins.length === 0 ? (
                <EmptyState
                  title="No managed admins yet"
                  description="Create the first username/password account here and assign only the tabs that account should open."
                />
              ) : (
                admins.map((admin) => {
                  const isBusy = busyAdminId === admin.id;

                  return (
                    <div
                      key={admin.id}
                      className="rounded-[1.35rem] border border-[#d8e8f3] bg-[#f8fbff] p-4"
                    >
                      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_auto]">
                        <div className="grid gap-3 md:grid-cols-2">
                          <Input
                            value={admin.displayName}
                            onChange={(event) =>
                              updateAdminLocally(admin.id, { displayName: event.target.value })
                            }
                            className="h-10 rounded-2xl bg-white"
                            disabled={isBusy}
                            placeholder="Display name"
                          />
                          <Input
                            value={admin.username}
                            onChange={(event) =>
                              updateAdminLocally(admin.id, { username: event.target.value })
                            }
                            className="h-10 rounded-2xl bg-white"
                            disabled={isBusy}
                            placeholder="Username"
                          />
                          <Input
                            value={admin.email ?? ""}
                            onChange={(event) =>
                              updateAdminLocally(admin.id, { email: event.target.value || null })
                            }
                            className="h-10 rounded-2xl bg-white"
                            disabled={isBusy}
                            placeholder="Email (optional)"
                          />
                          <select
                            value={admin.role}
                            onChange={(event) =>
                              handleRoleChange(admin.id, event.target.value as ManagedAdminRole)
                            }
                            className="h-10 rounded-2xl border border-input bg-white px-4 text-sm outline-none"
                            disabled={isBusy}
                          >
                            {(canAssignOwnerRole || admin.role === "OWNER") && (
                              <option value="OWNER">OWNER</option>
                            )}
                            <option value="ADMIN">ADMIN</option>
                            <option value="REVIEWER">REVIEWER</option>
                          </select>

                          <div className="md:col-span-2 rounded-[1rem] border border-[#d8e8f3] bg-white px-4 py-4">
                            <div className="flex flex-wrap gap-2">
                              {ADMIN_PANELS.map((panel) => {
                                const teamPanelDisabled =
                                  panel === "team" && admin.role === "REVIEWER";

                                return (
                                  <label
                                    key={panel}
                                    className={cn(
                                      "flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold",
                                      teamPanelDisabled
                                        ? "border-slate-200 bg-slate-50 text-slate-400"
                                        : admin.allowedPanels.includes(panel)
                                          ? "border-[#4b86f6] bg-[#edf5ff] text-[#28598d]"
                                          : "border-[#d8e8f3] bg-[#f8fbff] text-[#607fa1]",
                                    )}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={admin.allowedPanels.includes(panel)}
                                      onChange={() => handleAdminPanelToggle(admin.id, panel)}
                                      disabled={teamPanelDisabled || isBusy}
                                      className="size-3.5 rounded border-slate-300"
                                    />
                                    {panelLabels[panel]}
                                  </label>
                                );
                              })}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col gap-3 xl:w-[220px]">
                          <button
                            type="button"
                            onClick={() =>
                              updateAdminLocally(admin.id, { isActive: !admin.isActive })
                            }
                            className={cn(
                              "rounded-full px-4 py-2 text-sm font-semibold transition",
                              admin.isActive
                                ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                                : "border border-slate-200 bg-white text-slate-600",
                            )}
                            disabled={isBusy}
                          >
                            {admin.isActive ? "Active" : "Inactive"}
                          </button>

                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => handlePasswordReset(admin)}
                            disabled={isBusy}
                            className="rounded-full border-[#d8e8f3] bg-white text-[#244970]"
                          >
                            {isBusy ? (
                              <>
                                <LoaderCircle className="size-4 animate-spin" />
                                Updating...
                              </>
                            ) : (
                              <>
                                <KeyRound className="size-4" />
                                Reset password
                              </>
                            )}
                          </Button>

                          <Button
                            type="button"
                            onClick={() => handleSaveAdmin(admin)}
                            disabled={isBusy}
                            className="rounded-full border-0 bg-[linear-gradient(135deg,#4b86f6_0%,#35b35d_64%,#f5b21d_100%)] text-white shadow-[0_16px_28px_-18px_rgba(75,135,246,0.58)] hover:brightness-[0.98]"
                          >
                            {isBusy ? (
                              <>
                                <LoaderCircle className="size-4 animate-spin" />
                                Saving...
                              </>
                            ) : (
                              "Save access"
                            )}
                          </Button>

                          <div className="rounded-[1rem] border border-[#d8e8f3] bg-white px-3 py-3 text-xs leading-6 text-[#607fa1]">
                            First tab on login:
                            <span className="ml-1 font-semibold text-[#173456]">
                              {panelLabels[admin.allowedPanels[0] ?? "businesses"]}
                            </span>
                          </div>
                          <div className="rounded-[1rem] border border-[#d8e8f3] bg-white px-3 py-3 text-xs leading-6 text-[#607fa1]">
                            Last login:
                            <span className="ml-1 font-semibold text-[#173456]">
                              {admin.lastLoginAt
                                ? new Date(admin.lastLoginAt).toLocaleString()
                                : "Never"}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
