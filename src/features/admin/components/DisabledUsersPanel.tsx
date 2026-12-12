import { useState } from "react";

import { Search, UserCog, UserRoundPlus } from "lucide-react";

import { SuccessToast } from "@/components/common/SuccessToast";
import { AdminPanel, adminPanelInputClassName } from "./AdminPanel";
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
  const [successToast, setSuccessToast] = useState<{
    title: string;
    description: string;
  } | null>(null);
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

  const handleEnableUser = (userId: number, username: string) => {
    toggleUserStatusMutation.mutate(
      {
        userId,
        enabled: true,
      },
      {
        onSuccess: () => {
          setSuccessToast({
            title: "User reactivated",
            description: `${username} can now access the platform again.`,
          });
        },
      }
    );
  };

  return (
    <>
      {successToast && (
        <SuccessToast {...successToast} onClose={() => setSuccessToast(null)} />
      )}

      <AdminPanel
        icon={UserCog}
        title="Disabled user management"
        open={open}
        onToggle={handleToggle}
      >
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
                className={`${adminPanelInputClassName} pr-16 pl-10`}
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
                    toggleUserStatusMutation.variables?.userId === user.id;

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
                        onClick={() => handleEnableUser(user.id, user.username)}
                        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-semibold tracking-wide text-white/75 transition-colors hover:border-violet-300/30 hover:bg-violet-300/[0.08] hover:text-white focus-visible:ring-2 focus-visible:ring-violet-300/70 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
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
      </AdminPanel>
    </>
  );
}
