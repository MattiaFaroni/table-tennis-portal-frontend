import { useEffect, useState } from "react";

import {
  CheckCircle2,
  ChevronDown,
  Search,
  UserRoundCheck,
  UserRoundPlus,
  X,
} from "lucide-react";

import { UserAvatar } from "@/features/dashboard/components/UserAvatar";
import { useToggleUserStatus } from "@/features/users/hooks/useToggleUserStatus";
import { getAvatar } from "@/lib/avatar";

import { useDisabledUsers } from "../hooks/useDisabledUsers";

type DisabledUser = {
  id: number;
  username: string;
  avatar?: string;
  singleElo?: number;
  doubleElo?: number;
};

type DisabledUsersResponse = {
  content?: DisabledUser[];
};

export function DisabledUsersPanel() {
  const [open, setOpen] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const disabledUsersQuery = useDisabledUsers();

  const toggleUserStatusMutation = useToggleUserStatus();

  const rawDisabledUsers = disabledUsersQuery.data as
    DisabledUser[] | DisabledUsersResponse | undefined;

  const disabledUsers = Array.isArray(rawDisabledUsers)
    ? rawDisabledUsers
    : (rawDisabledUsers?.content ?? []);
  const normalizedSearchQuery = searchQuery.trim().toLowerCase();
  const filteredDisabledUsers = disabledUsers.filter(
    (user) =>
      user.username.toLowerCase().includes(normalizedSearchQuery) ||
      String(user.id).includes(normalizedSearchQuery)
  );

  const handleToggle = () => {
    setOpen((value) => !value);
  };

  useEffect(() => {
    if (!showSuccessToast) {
      return;
    }

    const timeout = window.setTimeout(() => {
      setShowSuccessToast(false);
    }, 3000);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [showSuccessToast]);

  const handleEnableUser = (userId: number) => {
    toggleUserStatusMutation.mutate(
      {
        userId,
        enabled: true,
      },
      {
        onSuccess: () => {
          setShowSuccessToast(true);
        },
      }
    );
  };

  return (
    <>
      {showSuccessToast && (
        <div
          className="fixed top-4 right-4 z-50 sm:top-6 sm:right-6"
          aria-live="polite"
          aria-atomic="true"
        >
          <div
            role="status"
            className="flex w-[22rem] items-start gap-3 rounded-2xl border border-emerald-500/20 bg-[#111111] px-4 py-3 text-white shadow-[0_10px_30px_rgba(0,0,0,0.35)]"
          >
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-white">
                User re-enabled successfully
              </p>

              <p className="mt-1 text-xs text-white/60">
                The user can now log in again.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowSuccessToast(false)}
              className="shrink-0 text-white/40 transition hover:text-white/75"
              aria-label="Close notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <section className="group relative mb-3 overflow-hidden rounded-2xl border border-white/10 bg-[#101112] shadow-[0_12px_36px_rgba(0,0,0,0.2)]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(52,211,153,0.12),transparent_48%)]" />

        <div className="relative">
          <div className="flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-300/15 bg-emerald-300/10 text-emerald-200 shadow-inner shadow-emerald-200/5">
                <UserRoundCheck
                  className="h-[18px] w-[18px]"
                  aria-hidden="true"
                />
              </div>

              <div className="min-w-0">
                <p className="text-[9px] font-semibold tracking-wide text-emerald-200/75 uppercase">
                  Admin tools
                </p>
                <h2 className="mt-0.5 truncate text-sm font-semibold tracking-tight text-white/90">
                  Disabled user management
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={handleToggle}
              aria-expanded={open}
              className={`inline-flex shrink-0 items-center justify-center gap-1.5 self-end rounded-xl px-3 py-1.5 text-xs font-semibold tracking-wide transition-colors focus-visible:ring-2 focus-visible:ring-emerald-300/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#101112] focus-visible:outline-none sm:self-center ${
                open
                  ? "border border-white/15 bg-white/[0.05] text-white/75 hover:border-emerald-200/30 hover:bg-white/[0.09] hover:text-white"
                  : "bg-emerald-300 text-[#07120d] shadow-[0_6px_20px_rgba(52,211,153,0.16)] hover:bg-emerald-200"
              }`}
            >
              {open ? (
                <>
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  Close
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  Open
                </>
              )}
            </button>
          </div>

          {open && (
            <div className="relative border-t border-white/[0.08] bg-black/15 p-3.5 sm:p-4">
              {disabledUsersQuery.isLoading ? (
                <p className="text-xs text-white/60">Loading disabled users…</p>
              ) : disabledUsersQuery.isError ? (
                <div
                  role="alert"
                  className="rounded-lg border border-red-400/20 bg-red-400/[0.08] px-3 py-2 text-xs text-red-200"
                >
                  {disabledUsersQuery.error instanceof Error
                    ? disabledUsersQuery.error.message
                    : "Unable to load disabled users"}
                </div>
              ) : disabledUsers.length === 0 ? (
                <p className="text-xs text-white/50">No disabled users.</p>
              ) : (
                <div className="space-y-3">
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-white/35" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      placeholder="Search by username or ID…"
                      aria-label="Search disabled users by username or ID"
                      className="h-9 w-full rounded-lg border border-white/10 bg-white/[0.04] pr-16 pl-10 text-xs text-white transition placeholder:text-white/25 hover:border-white/15 hover:bg-white/[0.06] focus:border-emerald-300/50 focus:bg-white/[0.06] focus:ring-2 focus:ring-emerald-300/10 focus:outline-none"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery("")}
                        className="absolute inset-y-0 right-3 flex items-center text-xs font-semibold text-white/45 transition hover:text-white/80"
                        aria-label="Clear disabled users search"
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  {filteredDisabledUsers.length === 0 ? (
                    <p className="text-xs text-white/50">
                      No disabled users match your search.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {filteredDisabledUsers.map((user) => {
                        const isEnabling =
                          toggleUserStatusMutation.isPending &&
                          toggleUserStatusMutation.variables?.userId ===
                            user.id;

                        return (
                          <div
                            key={user.id}
                            className="flex h-[4.5rem] items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/[0.03] px-3"
                          >
                            <div className="flex min-w-0 flex-1 items-center gap-2.5">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center">
                                <UserAvatar
                                  username={user.username}
                                  avatar={getAvatar(user.avatar)}
                                  size="sm"
                                />
                              </div>
                              <div className="flex min-w-0 flex-col justify-center">
                                <p className="truncate text-xs leading-4 font-medium text-white">
                                  {user.username}
                                </p>
                                <p className="text-[10px] leading-3 text-white/40">
                                  User ID #{user.id}
                                </p>
                                <div className="grid grid-cols-2 gap-2 text-[10px] leading-3 text-white/50">
                                  <span title="Single ELO">
                                    Single: {user.singleElo ?? "—"}
                                  </span>
                                  <span title="Double ELO">
                                    Double: {user.doubleElo ?? "—"}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <button
                              type="button"
                              disabled={toggleUserStatusMutation.isPending}
                              onClick={() => handleEnableUser(user.id)}
                              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-semibold tracking-wide text-white/75 transition-colors hover:border-emerald-200/30 hover:bg-white/[0.09] hover:text-white focus-visible:ring-2 focus-visible:ring-emerald-300/70 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <UserRoundPlus
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              {isEnabling ? "Enabling…" : "Enable"}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {toggleUserStatusMutation.isError && (
                <div
                  role="alert"
                  className="mt-3 rounded-lg border border-red-400/20 bg-red-400/[0.08] px-3 py-2 text-xs text-red-200"
                >
                  {toggleUserStatusMutation.error instanceof Error
                    ? toggleUserStatusMutation.error.message
                    : "Unable to enable user"}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
