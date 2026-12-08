import { useLayoutEffect, useRef, useState } from "react";
import { Trophy, UserRound, Users } from "lucide-react";

import type { RankingType } from "@/api/rankings.api";

import { useMyProfile } from "@/features/dashboard/hooks/useMyProfile";
import { cn } from "@/lib/utils";

import { useToggleUserStatus } from "@/features/users/hooks/useToggleUserStatus";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { SuccessToast } from "@/components/common/SuccessToast";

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
  const [pageSize, setPageSize] = useState(5);
  const pageSizeRef = useRef(pageSize);
  const rankingsAreaRef = useRef<HTMLDivElement>(null);
  const [userToDisable, setUserToDisable] = useState<UserToDisable | null>(
    null
  );
  const [successToast, setSuccessToast] = useState<{
    title: string;
    description: string;
  } | null>(null);

  useLayoutEffect(() => {
    const updatePageSize = () => {
      const rankingsArea = rankingsAreaRef.current;
      const footer = document.querySelector<HTMLElement>("[data-app-footer]");

      if (!rankingsArea) {
        return;
      }

      const card = rankingsArea.querySelector<HTMLElement>(
        "[data-ranking-card]"
      );
      const table = rankingsArea.querySelector("table");
      const tableRow = table?.querySelector("tbody tr");
      const tableHeader = table?.querySelector("thead");
      const isTableVisible =
        table != null && window.getComputedStyle(table).display !== "none";
      const row = isTableVisible ? tableRow : card;

      if (!row) {
        return;
      }

      const footerHeight = footer?.getBoundingClientRect().height ?? 36;
      const availableHeight =
        window.innerHeight -
        rankingsArea.getBoundingClientRect().top -
        footerHeight -
        48;
      const listPadding = 36;
      const gap = 8;
      const rowHeight = row.getBoundingClientRect().height;
      const headerHeight = isTableVisible
        ? (tableHeader?.getBoundingClientRect().height ?? 40)
        : 0;
      const availableForRows =
        availableHeight -
        listPadding -
        headerHeight +
        (isTableVisible ? 0 : gap);
      const nextPageSize = Math.max(
        1,
        Math.floor(availableForRows / (rowHeight + (isTableVisible ? 0 : gap)))
      );

      if (pageSizeRef.current !== nextPageSize) {
        const previousPageSize = pageSizeRef.current;
        pageSizeRef.current = nextPageSize;
        setPageSize(nextPageSize);
        setPage((currentPage) =>
          Math.floor((currentPage * previousPageSize) / nextPageSize)
        );
      }
    };

    updatePageSize();
    window.addEventListener("resize", updatePageSize);

    const resizeObserver = new ResizeObserver(updatePageSize);
    if (rankingsAreaRef.current) {
      resizeObserver.observe(rankingsAreaRef.current);
      if (rankingsAreaRef.current.parentElement) {
        resizeObserver.observe(rankingsAreaRef.current.parentElement);
      }
    }

    const footer = document.querySelector<HTMLElement>("[data-app-footer]");
    if (footer) {
      resizeObserver.observe(footer);
    }

    return () => {
      window.removeEventListener("resize", updatePageSize);
      resizeObserver.disconnect();
    };
  }, []);

  const profileQuery = useMyProfile();

  const isAdmin = profileQuery.data?.data?.role === "ADMIN";
  const currentUserId = profileQuery.data?.data?.id;

  const toggleUserStatusMutation = useToggleUserStatus();

  const leaderboardQuery = useLeaderboard(type, page, pageSize);
  const leaderQuery = useLeaderboard(type, 0, 1);
  const myPositionQuery = useMyLeaderboardPosition(type);

  const leaderboard = leaderboardQuery.data;
  const entries = leaderboard?.content ?? [];
  const myPosition = myPositionQuery.data;
  const totalPages = leaderboard?.totalPages ?? 1;
  const leaderRating = Math.round(leaderQuery.data?.content?.[0]?.rating ?? 0);

  if (leaderboard && !leaderboardQuery.isFetching && page >= totalPages) {
    setPage(Math.max(0, totalPages - 1));
  }

  const handleTypeChange = (nextType: RankingType) => {
    setType(nextType);
    setPage(0);
  };

  const handlePreviousPage = () => {
    setPage((currentPage) => Math.max(0, currentPage - 1));
  };

  const handleNextPage = () => {
    if (!leaderboard || page >= totalPages - 1) {
      return;
    }

    setPage((currentPage) => Math.min(currentPage + 1, totalPages - 1));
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

      setSuccessToast({
        title: "User disabled",
        description: `${userToDisable.username} can no longer access the platform.`,
      });
      setUserToDisable(null);
    } catch {
      setUserToDisable(null);
    }
  };

  return (
    <>
      {successToast && (
        <SuccessToast {...successToast} onClose={() => setSuccessToast(null)} />
      )}

      <section className="relative mb-3 overflow-hidden rounded-2xl border border-violet-400/25 bg-[radial-gradient(ellipse_at_12%_0%,rgba(167,139,250,0.12),transparent_46%),linear-gradient(135deg,#171717_0%,#0f0f0f_62%)] shadow-[0_0_0_1px_rgba(255,255,255,0.03),0_12px_32px_rgba(0,0,0,0.18)]">
        <div className="relative flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-300/15 bg-violet-300/10 text-violet-200 shadow-inner shadow-violet-200/5">
              <Trophy className="h-[18px] w-[18px]" aria-hidden="true" />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-wide text-violet-200/75 uppercase">
                Leaderboard
              </p>
              <h1 className="mt-0.5 text-sm font-semibold tracking-tight text-white/90">
                Rankings
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
            {myPosition && (
              <div className="flex h-[38px] items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 text-xs text-white/60">
                <span>Rank</span>
                <span className="font-semibold text-white">
                  #{myPosition.rank ?? "—"}
                </span>
                <span className="text-white/25">·</span>
                <span>Rating</span>
                <span className="font-semibold text-white">
                  {Math.round(myPosition.rating ?? 0)}
                </span>
              </div>
            )}

            <div
              aria-label="Match type"
              className="relative inline-grid w-fit grid-cols-2 items-center gap-1 rounded-xl border border-white/10 bg-white/5 p-1"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-lg border transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  type === "SINGLE"
                    ? "translate-x-0 border-amber-400/40 bg-[linear-gradient(145deg,rgba(251,191,36,0.18),#0f0f0f_85%)] shadow-[0_0_14px_rgba(251,191,36,0.18)]"
                    : "translate-x-full border-sky-400/40 bg-[linear-gradient(145deg,rgba(56,189,248,0.18),#0f0f0f_85%)] shadow-[0_0_14px_rgba(56,189,248,0.18)]"
                )}
              />
              <button
                type="button"
                aria-pressed={type === "SINGLE"}
                onClick={() => handleTypeChange("SINGLE")}
                className={cn(
                  "relative z-10 inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-300 ease-in-out",
                  type === "SINGLE"
                    ? "text-amber-400"
                    : "text-white/60 hover:text-white"
                )}
              >
                <UserRound aria-hidden="true" className="size-3.5" />
                Single
              </button>

              <button
                type="button"
                aria-pressed={type === "DOUBLE"}
                onClick={() => handleTypeChange("DOUBLE")}
                className={cn(
                  "relative z-10 inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-300 ease-in-out",
                  type === "DOUBLE"
                    ? "text-sky-400"
                    : "text-white/60 hover:text-white"
                )}
              >
                <Users aria-hidden="true" className="size-3.5" />
                Double
              </button>
            </div>
          </div>
        </div>
      </section>

      <div ref={rankingsAreaRef} className="min-w-0">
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

            {leaderboard && totalPages > 1 && (
              <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={page <= 0 || leaderboardQuery.isFetching}
                  onClick={handlePreviousPage}
                  className="inline-flex items-center justify-center rounded-full border border-white/10 px-3 py-1.5 text-xs font-medium text-white/60 transition-colors duration-300 ease-in-out hover:bg-white/[0.05] hover:text-white focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <button
                  type="button"
                  disabled={
                    page >= totalPages - 1 || leaderboardQuery.isFetching
                  }
                  onClick={handleNextPage}
                  className="inline-flex items-center justify-center rounded-full border border-white/10 px-3 py-1.5 text-xs font-medium text-white/60 transition-colors duration-300 ease-in-out hover:bg-white/[0.05] hover:text-white focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>

                <span className="px-1 text-xs text-white/50 tabular-nums">
                  Page {(leaderboard.page ?? page) + 1} / {totalPages}
                </span>
              </div>
            )}
          </>
        )}
      </div>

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
