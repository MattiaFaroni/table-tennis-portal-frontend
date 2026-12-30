import { useLayoutEffect, useRef, useState } from "react";
import { useMyProfile } from "@/features/dashboard/hooks/useMyProfile";
import { useHeadToHead } from "@/features/dashboard/hooks/useHeadToHead";
import { MatchesFilters } from "../components/MatchesFilters";
import { MatchesTable, type MatchSummary } from "../components/MatchesTable";
import { CreateMatchPanel } from "../components/CreateMatchPanel";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useAllMatches } from "../hooks/useAllMatches";
import { useCancelMatch } from "../hooks/useCancelMatch";
import { cn } from "@/lib/utils";

type MatchType = "ALL" | "SINGLE" | "DOUBLE";
type MatchResult = "ALL" | "WON" | "LOST";

export function MatchesPage() {
  const [type, setType] = useState<MatchType>("ALL");

  const [result, setResult] = useState<MatchResult>("ALL");

  const [page, setPage] = useState(0);

  const [pageSize, setPageSize] = useState(8);
  const pageSizeRef = useRef(pageSize);
  const matchesAreaRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const updatePageSize = () => {
      const matchesArea = matchesAreaRef.current;
      const footer = document.querySelector<HTMLElement>("[data-app-footer]");
      const createMatchPanel = document.querySelector<HTMLElement>(
        "[data-create-match-panel]"
      );

      if (!matchesArea) {
        return;
      }

      if (createMatchPanel?.dataset.open === "true") {
        return;
      }

      const matchCard =
        matchesArea.querySelector<HTMLElement>("[data-match-card]");
      const table = matchesArea.querySelector("table");
      const tableRow = table?.querySelector("tbody tr");
      const tableHeader = table?.querySelector("thead");
      const isTableVisible =
        table != null && window.getComputedStyle(table).display !== "none";
      const row = isTableVisible ? tableRow : matchCard;

      if (!row) {
        return;
      }

      const footerHeight = footer?.getBoundingClientRect().height ?? 36;
      const availableHeight =
        window.innerHeight -
        matchesArea.getBoundingClientRect().top -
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
    if (matchesAreaRef.current) {
      resizeObserver.observe(matchesAreaRef.current);
      if (matchesAreaRef.current.parentElement) {
        resizeObserver.observe(matchesAreaRef.current.parentElement);
      }
    }

    const footer = document.querySelector<HTMLElement>("[data-app-footer]");
    if (footer) {
      resizeObserver.observe(footer);
    }

    const createMatchPanel = document.querySelector<HTMLElement>(
      "[data-create-match-panel]"
    );
    if (createMatchPanel) {
      resizeObserver.observe(createMatchPanel);
    }

    return () => {
      window.removeEventListener("resize", updatePageSize);
      resizeObserver.disconnect();
    };
  }, []);

  const [playerQuery, setPlayerQuery] = useState("");

  const [selectedPlayerId, setSelectedPlayerId] = useState<number | null>(null);

  const [selectedPlayerName, setSelectedPlayerName] = useState<
    string | undefined
  >(undefined);

  const [opponentQuery, setOpponentQuery] = useState("");

  const [opponentUserId, setOpponentUserId] = useState<number | undefined>(
    undefined
  );

  const [opponentName, setOpponentName] = useState<string | undefined>(
    undefined
  );

  const [matchToCancel, setMatchToCancel] = useState<number | null>(null);

  const [hasUserChangedFilter, setHasUserChangedFilter] = useState(false);

  const profileQuery = useMyProfile();
  const profile = profileQuery.data?.data;

  const isAdmin = profile?.role === "ADMIN";
  const currentUserId = profile?.id ?? null;

  const cancelMatchMutation = useCancelMatch();

  const activePlayerId = hasUserChangedFilter
    ? selectedPlayerId
    : (profile?.id ?? null);
  const activePlayerName = hasUserChangedFilter
    ? selectedPlayerName
    : (profile?.username ?? "");
  const activePlayerQuery = hasUserChangedFilter
    ? playerQuery
    : (profile?.username ?? playerQuery);

  const winner = result === "ALL" ? undefined : result === "WON";

  const matchesFilter = {
    userId: activePlayerId ?? undefined,
    opponentId: opponentUserId,
    type,
    winner,
    page,
    size: pageSize,
  };

  const matchesQuery = useAllMatches(matchesFilter);

  const pageData = matchesQuery.data;

  const currentMatches: MatchSummary[] =
    (pageData?.content as MatchSummary[] | undefined) ?? [];

  const headToHeadQuery = useHeadToHead(activePlayerId, opponentUserId);

  const headToHead = headToHeadQuery.data;

  const singleHeadToHeadTotal = headToHead?.singleMatches ?? 0;
  const singleHeadToHeadWins = headToHead?.singlePlayerWins ?? 0;
  const singleHeadToHeadLosses = headToHead?.singleOpponentWins ?? 0;
  const singleHeadToHeadWinRate =
    singleHeadToHeadTotal > 0
      ? Math.round((singleHeadToHeadWins / singleHeadToHeadTotal) * 100)
      : 0;

  const doubleHeadToHeadTotal = headToHead?.doubleMatches ?? 0;
  const doubleHeadToHeadWins = headToHead?.doublePlayerWins ?? 0;
  const doubleHeadToHeadLosses = headToHead?.doubleOpponentWins ?? 0;
  const doubleHeadToHeadWinRate =
    doubleHeadToHeadTotal > 0
      ? Math.round((doubleHeadToHeadWins / doubleHeadToHeadTotal) * 100)
      : 0;

  const isInitialLoading = matchesQuery.isPending && !matchesQuery.data;

  const isFirstPage = pageData?.first ?? page === 0;

  const isLastPage = pageData?.last ?? true;

  const currentPageNumber = (pageData?.number ?? page) + 1;

  const totalPages = Math.max(1, pageData?.totalPages ?? 1);

  const lastPage = Math.max(0, totalPages - 1);
  if (
    pageData &&
    !matchesQuery.isFetching &&
    !matchesQuery.isPlaceholderData &&
    page > lastPage
  ) {
    setPage(lastPage);
  }

  const handleChangePlayer = (userId: number | null, username?: string) => {
    setSelectedPlayerId(userId);
    setSelectedPlayerName(username ?? "");
    setPlayerQuery(username ?? "");

    setHasUserChangedFilter(true);

    setOpponentUserId(undefined);
    setOpponentName(undefined);
    setOpponentQuery("");

    setResult("ALL");
    setPage(0);
  };

  const handleSelectOpponent = (userId: number, username: string) => {
    setOpponentUserId(userId);
    setOpponentName(username);
    setPage(0);
  };

  const handleChangeOpponentQuery = (value: string) => {
    setOpponentQuery(value);

    if (!value.trim()) {
      setOpponentUserId(undefined);
      setOpponentName(undefined);
      setPage(0);
    }
  };

  const handleChangeType = (value: MatchType) => {
    setType(value);
    setPage(0);
  };

  const handleChangeResult = (value: MatchResult) => {
    if (activePlayerId == null && value !== "ALL") {
      return;
    }

    setResult(value);
    setPage(0);
  };

  const handleAskCancelMatch = (matchId: number) => {
    setMatchToCancel(matchId);
  };

  const handleCloseCancelModal = () => {
    if (!cancelMatchMutation.isPending) {
      setMatchToCancel(null);
    }
  };

  const handleConfirmCancelMatch = async () => {
    if (matchToCancel == null) {
      return;
    }

    try {
      await cancelMatchMutation.mutateAsync(matchToCancel);

      setMatchToCancel(null);

      if (currentMatches.length === 1 && page > 0) {
        setPage((currentPage) => currentPage - 1);

        return;
      }

      await matchesQuery.refetch();
    } catch {
      setMatchToCancel(null);
    }
  };

  const showHeadToHead = activePlayerId != null && opponentUserId != null;

  return (
    <>
      {isAdmin && <CreateMatchPanel />}

      <MatchesFilters
        type={type}
        result={result}
        opponentQuery={opponentQuery}
        selectedOpponentName={opponentName}
        playerQuery={activePlayerQuery}
        selectedPlayerId={activePlayerId}
        currentUserId={currentUserId}
        selectedPlayerName={activePlayerName}
        onChangePlayer={handleChangePlayer}
        onChangePlayerQuery={(value) => {
          setHasUserChangedFilter(true);
          setPlayerQuery(value);
        }}
        onChangeType={handleChangeType}
        onChangeResult={handleChangeResult}
        onChangeOpponentQuery={handleChangeOpponentQuery}
        onSelectOpponent={handleSelectOpponent}
      />

      {showHeadToHead && headToHeadQuery.isPending && (
        <div className="dashboard-panel mb-3 p-3 text-xs text-white/60 sm:p-4">
          Loading head-to-head…
        </div>
      )}

      {showHeadToHead && headToHeadQuery.isError && (
        <div className="mb-3 rounded-2xl border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-300 sm:p-4">
          Unable to load head-to-head statistics.
        </div>
      )}

      {showHeadToHead && headToHeadQuery.isSuccess && (
        <div className="mb-3 grid gap-2 lg:grid-cols-2">
          <HeadToHeadStats
            type="SINGLE"
            wins={singleHeadToHeadWins}
            losses={singleHeadToHeadLosses}
            winRate={singleHeadToHeadWinRate}
          />
          <HeadToHeadStats
            type="DOUBLE"
            wins={doubleHeadToHeadWins}
            losses={doubleHeadToHeadLosses}
            winRate={doubleHeadToHeadWinRate}
          />
        </div>
      )}

      <div ref={matchesAreaRef} className="min-w-0">
        {isInitialLoading ? (
          <p className="text-xs text-white/60">Loading matches…</p>
        ) : matchesQuery.isError ? (
          <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-xs text-red-300">
            Unable to load matches.
          </div>
        ) : (
          <>
            <MatchesTable
              matches={currentMatches}
              highlightedPlayerId={activePlayerId}
              isAdmin={isAdmin}
              onCancelMatch={handleAskCancelMatch}
              cancellingMatchId={
                cancelMatchMutation.isPending
                  ? cancelMatchMutation.variables
                  : null
              }
            />

            <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                disabled={isFirstPage || matchesQuery.isFetching}
                onClick={() =>
                  setPage((currentPage) => Math.max(0, currentPage - 1))
                }
                className="inline-flex min-h-9 items-center justify-center rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-white/60 transition-colors duration-300 ease-in-out hover:bg-white/[0.05] hover:text-white focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <button
                type="button"
                disabled={isLastPage || matchesQuery.isFetching}
                onClick={() => setPage((currentPage) => currentPage + 1)}
                className="inline-flex min-h-9 items-center justify-center rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-white/60 transition-colors duration-300 ease-in-out hover:bg-white/[0.05] hover:text-white focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>

              <span className="px-1 text-xs text-white/50 tabular-nums">
                Page {currentPageNumber} / {totalPages}
              </span>
            </div>
          </>
        )}
      </div>

      <ConfirmDialog
        isOpen={matchToCancel != null}
        title="Cancel match?"
        description="This match will be cancelled and its rating changes may be rolled back."
        confirmLabel="Cancel match"
        cancelLabel="Keep match"
        loadingLabel="Cancelling..."
        isLoading={cancelMatchMutation.isPending}
        variant="destructive"
        onCancel={handleCloseCancelModal}
        onConfirm={handleConfirmCancelMatch}
      />
    </>
  );
}

interface HeadToHeadStatsProps {
  type: "SINGLE" | "DOUBLE";
  wins: number;
  losses: number;
  winRate: number;
}

function HeadToHeadStats({
  type,
  wins,
  losses,
  winRate,
}: HeadToHeadStatsProps) {
  const title = type === "SINGLE" ? "Single" : "Double";

  return (
    <div
      aria-label={`${title} head-to-head statistics`}
      role="group"
      className="dashboard-panel flex min-h-9 min-w-0 items-center justify-between gap-2 px-3 text-xs"
    >
      <span
        className={cn(
          "inline-flex rounded-lg border px-2 py-0.5 text-xs font-medium",
          type === "SINGLE"
            ? "border-amber-400/40 bg-amber-400/10 text-amber-400"
            : "border-sky-400/40 bg-sky-400/10 text-sky-400"
        )}
      >
        {title}
      </span>
      <dl className="flex min-w-0 flex-1 items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <dt className="text-white/50">Wins</dt>
          <dd className="font-semibold text-emerald-300 tabular-nums">
            {wins}
          </dd>
        </div>
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <dt className="text-white/50">Losses</dt>
          <dd className="font-semibold text-rose-300 tabular-nums">{losses}</dd>
        </div>
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <dt className="text-white/50">Win rate</dt>
          <dd className="font-semibold text-[var(--app-accent)] tabular-nums">
            {winRate}%
          </dd>
        </div>
      </dl>
    </div>
  );
}
