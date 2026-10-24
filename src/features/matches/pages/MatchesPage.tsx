import { useEffect, useState } from "react";
import { useDynamicPageSize } from "@/hooks/useDynamicPageSize";
import { useMyProfile } from "@/features/dashboard/hooks/useMyProfile";
import { useHeadToHead } from "@/features/dashboard/hooks/useHeadToHead";
import { MatchesFilters } from "../components/MatchesFilters";
import { MatchesTable, type MatchSummary } from "../components/MatchesTable";
import { CreateMatchPanel } from "../components/CreateMatchPanel";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useAllMatches } from "../hooks/useAllMatches";
import { useCancelMatch } from "../hooks/useCancelMatch";

type MatchType = "ALL" | "SINGLE" | "DOUBLE";
type MatchResult = "ALL" | "WON" | "LOST";

export function MatchesPage() {
  const [type, setType] = useState<MatchType>("ALL");

  const [result, setResult] = useState<MatchResult>("ALL");

  const [page, setPage] = useState(0);

  const pageSize = useDynamicPageSize({
    rowHeight: 52,
    reservedHeight: 390,
    safetyRows: 0,
    minRows: 6,
    defaultRows: 8,
    onResize: () => setPage(0),
  });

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

  useEffect(() => {
    if (!profile || hasUserChangedFilter) {
      return;
    }

    setSelectedPlayerId(profile.id ?? null);
    setSelectedPlayerName(profile.username ?? "");
    setPlayerQuery(profile.username ?? "");
  }, [profile, hasUserChangedFilter]);

  const winner = result === "ALL" ? undefined : result === "WON";

  const matchesFilter = {
    userId: selectedPlayerId ?? undefined,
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

  const headToHeadQuery = useHeadToHead(selectedPlayerId, opponentUserId);

  const headToHead = headToHeadQuery.data;

  const headToHeadTotal = headToHead?.totalMatches ?? 0;

  const headToHeadWins = headToHead?.playerWins ?? 0;

  const headToHeadLosses = headToHead?.opponentWins ?? 0;

  const headToHeadWinRate =
    headToHeadTotal > 0
      ? Math.round((headToHeadWins / headToHeadTotal) * 100)
      : 0;

  const isInitialLoading = matchesQuery.isPending && !matchesQuery.data;

  const isFirstPage = pageData?.first ?? page === 0;

  const isLastPage = pageData?.last ?? true;

  const currentPageNumber = (pageData?.number ?? page) + 1;

  const totalPages = Math.max(1, pageData?.totalPages ?? 1);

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
    if (selectedPlayerId == null && value !== "ALL") {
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

  const showHeadToHead = selectedPlayerId != null && opponentUserId != null;

  return (
    <>
      {isAdmin && <CreateMatchPanel />}

      <MatchesFilters
        type={type}
        result={result}
        opponentQuery={opponentQuery}
        selectedOpponentName={opponentName}
        playerQuery={playerQuery}
        selectedPlayerId={selectedPlayerId}
        currentUserId={currentUserId}
        selectedPlayerName={selectedPlayerName}
        onChangePlayer={handleChangePlayer}
        onChangePlayerQuery={setPlayerQuery}
        onChangeType={handleChangeType}
        onChangeResult={handleChangeResult}
        onChangeOpponentQuery={handleChangeOpponentQuery}
        onSelectOpponent={handleSelectOpponent}
      />

      {showHeadToHead && headToHeadQuery.isPending && (
        <div className="mt-4 mb-2 flex items-center gap-2">
          <div className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/50">
            Loading head-to-head…
          </div>
        </div>
      )}

      {showHeadToHead && headToHeadQuery.isError && (
        <div className="mt-4 mb-2 flex items-center gap-2">
          <div className="rounded-full border border-red-500/20 bg-red-500/10 px-3 py-1.5 text-xs text-red-300">
            Unable to load head-to-head statistics.
          </div>
        </div>
      )}

      {showHeadToHead && headToHeadQuery.isSuccess && (
        <div className="mt-4 mb-2 flex items-center gap-2">
          <div className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/70">
            {headToHeadWins} Wins · {headToHeadLosses} Losses ·{" "}
            {headToHeadWinRate}% Win rate
          </div>
        </div>
      )}

      {isInitialLoading ? (
        <p className="text-sm text-white/60">Loading matches…</p>
      ) : matchesQuery.isError ? (
        <div className="rounded-[1.5rem] border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-300">
          Unable to load matches.
        </div>
      ) : (
        <>
          <MatchesTable
            matches={currentMatches}
            isAdmin={isAdmin}
            onCancelMatch={handleAskCancelMatch}
            cancellingMatchId={
              cancelMatchMutation.isPending
                ? cancelMatchMutation.variables
                : null
            }
          />

          <div className="mt-3 flex justify-end gap-2 text-xs text-white/60">
            <button
              type="button"
              disabled={isFirstPage || matchesQuery.isFetching}
              onClick={() =>
                setPage((currentPage) => Math.max(0, currentPage - 1))
              }
              className="rounded-full border border-white/10 px-3 py-1 disabled:opacity-40"
            >
              Prev
            </button>

            <button
              type="button"
              disabled={isLastPage || matchesQuery.isFetching}
              onClick={() => setPage((currentPage) => currentPage + 1)}
              className="rounded-full border border-white/10 px-3 py-1 disabled:opacity-40"
            >
              Next
            </button>

            <span>
              Page {currentPageNumber} / {totalPages}
            </span>
          </div>

          {matchesQuery.isFetching && (
            <p className="mt-2 text-right text-xs text-white/40">
              Loading page…
            </p>
          )}
        </>
      )}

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
