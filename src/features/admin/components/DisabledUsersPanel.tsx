import { useEffect, useState } from "react";

import { CheckCircle2, RotateCcw, X } from "lucide-react";

import { useToggleUserStatus } from "@/features/users/hooks/useToggleUserStatus";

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
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  const disabledUsersQuery = useDisabledUsers();

  const toggleUserStatusMutation = useToggleUserStatus();

  const rawDisabledUsers = disabledUsersQuery.data as
    DisabledUser[] | DisabledUsersResponse | undefined;

  const disabledUsers = Array.isArray(rawDisabledUsers)
    ? rawDisabledUsers
    : (rawDisabledUsers?.content ?? []);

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

      <div className="mt-4 rounded-[1.5rem] border border-white/10 bg-[#0f0f0f] p-5 shadow-[0_0_0_1px_rgba(255,255,255,0.03)]">
        <div className="mb-4">
          <p className="text-xs tracking-[0.18em] text-white/40 uppercase">
            Admin
          </p>

          <h2 className="mt-1 text-xs font-semibold text-white/90">
            Disabled users
          </h2>

          <p className="mt-1 text-xs text-white/50">
            Reactivate users who are currently unable to log in.
          </p>
        </div>

        {disabledUsersQuery.isLoading ? (
          <p className="text-xs text-white/60">Loading disabled users…</p>
        ) : disabledUsersQuery.isError ? (
          <div className="rounded-[1rem] border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
            {disabledUsersQuery.error instanceof Error
              ? disabledUsersQuery.error.message
              : "Unable to load disabled users"}
          </div>
        ) : disabledUsers.length === 0 ? (
          <p className="text-xs text-white/50">No disabled users.</p>
        ) : (
          <div className="space-y-2">
            {disabledUsers.map((user) => {
              const isEnabling =
                toggleUserStatusMutation.isPending &&
                toggleUserStatusMutation.variables?.userId === user.id;

              return (
                <div
                  key={user.id}
                  className="flex items-center justify-between gap-3 rounded-[1rem] border border-white/10 bg-white/[0.03] px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-white">
                      {user.username}
                    </p>

                    <p className="mt-1 text-xs text-white/40">
                      User ID #{user.id}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={toggleUserStatusMutation.isPending}
                    onClick={() => handleEnableUser(user.id)}
                    className="flex shrink-0 items-center gap-2 rounded-full border border-white/10 px-3 py-1.5 text-xs text-white/70 transition hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />

                    {isEnabling ? "Enabling..." : "Enable"}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {toggleUserStatusMutation.isError && (
          <div className="mt-4 rounded-[1rem] border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
            {toggleUserStatusMutation.error instanceof Error
              ? toggleUserStatusMutation.error.message
              : "Unable to enable user"}
          </div>
        )}
      </div>
    </>
  );
}
