import { useEffect, useState } from "react";

import type { RankingType } from "@/api/rankings.api";

import { useDynamicPageSize } from "@/hooks/useDynamicPageSize";
import { useMyProfile } from "@/features/dashboard/hooks/useMyProfile";
import { cn } from "@/lib/utils";

import { useToggleUserStatus } from "@/features/users/hooks/useToggleUserStatus";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

import { RankingsTable } from "../components/RankingsTable";
import { useLeaderboard } from "../hooks/useLeaderboard";
import { useMyLeaderboardPosition } from "../hooks/useMyLeaderboardPosition";

type UserToDisable = {
  id: number;
  username: string;
};

export function RankingsPage() {
  const [type, setType] = useState<RankingType>("SINGLE");
  const [page, setPage] = useState(0);
  const pageSize = useDynamicPageSize({
    rowHeight: 46,
    reservedHeight: 390,
    safetyRows: 0,
    minRows: 3,
    defaultRows: 5,
  });
  const [userToDisable, setUserToDisable] = useState<UserToDisable | null>(
    null
  );

  const profileQuery = useMyProfile();

  const isAdmin = profileQuery.data?.data?.role === "ADMIN";
  const currentUserId = profileQuery.data?.data?.id;

  const toggleUserStatusMutation = useToggleUserStatus();

  useEffect(() => {
    setPage(0);
  }, [type]);

  const leaderboardQuery = useLeaderboard(type, page, pageSize);
  const leaderQuery = useLeaderboard(type, 0, 1);
  const myPositionQuery = useMyLeaderboardPosition(type);

  const leaderboard = leaderboardQuery.data;
  const entries = leaderboard?.content ?? [];
  const myPosition = myPositionQuery.data;
  const totalPages = leaderboard?.totalPages ?? 1;
  const leaderRating = Math.round(leaderQuery.data?.content?.[0]?.rating ?? 0);

  const handleTypeChange = (nextType: RankingType) => {
    setType(nextType);
    setPage(0);
  };

  const handlePreviousPage = () => {
    setPage((currentPage) => Math.max(0, currentPage - 1));
  };

  const handleNextPage = () => {
    if (!leaderboard || leaderboard.last) {
      return;
    }

    setPage((currentPage) => currentPage + 1);
  };

  const handleAskDisableUser = (userId: number, username: string) => {
    setUserToDisable({ id: userId, username });
  };

  const handleCloseDisableModal = () => {
    if (!toggleUserStatusMutation.isPending) {
      setUserToDisable(null);
    }
  };

  const handleConfirmDisableUser = async () => {
    if (!userToDisable) {
      return;
    }

    try {
      await toggleUserStatusMutation.mutateAsync({
        userId: userToDisable.id,
        enabled: false,
      });

      setUserToDisable(null);
    } catch {
      setUserToDisable(null);
    }
  };

  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 p-1">
          <button
            type="button"
            onClick={() => handleTypeChange("SINGLE")}
            className={cn(
              "rounded-full px-4 py-2 text-xs transition",
              type === "SINGLE"
                ? "bg-white text-black"
                : "text-white/70 hover:text-white"
            )}
          >
            Single
          </button>

          <button
            type="button"
            onClick={() => handleTypeChange("DOUBLE")}
            className={cn(
              "rounded-full px-4 py-2 text-xs transition",
              type === "DOUBLE"
                ? "bg-white text-black"
                : "text-white/70 hover:text-white"
            )}
          >
            Double
          </button>
        </div>

        {myPosition && (
          <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs text-white/60">
            Rank #{myPosition.rank ?? "—"} · Rating{" "}
            {Math.round(myPosition.rating ?? 0)}
          </div>
        )}
      </div>

      {leaderboardQuery.isLoading ? (
        <p className="text-xs text-white/60">Loading rankings…</p>
      ) : leaderboardQuery.isError ? (
        <div className="rounded-[1.5rem] border border-red-500/20 bg-red-500/10 p-5 text-xs text-red-300">
          Unable to load leaderboard.
        </div>
      ) : (
        <>
          <RankingsTable
            type={type}
            entries={entries}
            rankOffset={
              (leaderboard?.page ?? page) * (leaderboard?.size ?? pageSize)
            }
            leaderRating={leaderRating}
            currentUserId={currentUserId}
            isAdmin={isAdmin}
            onDisableUser={handleAskDisableUser}
            togglingUserId={
              toggleUserStatusMutation.isPending
                ? toggleUserStatusMutation.variables?.userId
                : null
            }
          />

          {leaderboard && (
            <div className="mt-3 flex justify-end gap-2 text-xs text-white/60">
              <button
                type="button"
                disabled={leaderboard.first || leaderboardQuery.isFetching}
                onClick={handlePreviousPage}
                className="rounded-full border border-white/10 px-3 py-1 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Prev
              </button>

              <button
                type="button"
                disabled={leaderboard.last || leaderboardQuery.isFetching}
                onClick={handleNextPage}
                className="rounded-full border border-white/10 px-3 py-1 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>

              <span>
                Page {(leaderboard.page ?? 0) + 1} / {totalPages}
              </span>
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        isOpen={Boolean(userToDisable)}
        title="Disable user?"
        description={
          userToDisable ? (
            <>
              Are you sure you want to disable{" "}
              <span className="font-medium text-white">
                {userToDisable.username}
              </span>
              ? This user will no longer be able to log in.
            </>
          ) : null
        }
        confirmLabel="Disable user"
        cancelLabel="Keep user"
        loadingLabel="Disabling..."
        isLoading={toggleUserStatusMutation.isPending}
        variant="destructive"
        onCancel={handleCloseDisableModal}
        onConfirm={handleConfirmDisableUser}
      />
    </>
  );
}
