import { cn } from "@/lib/utils";
import { CircleCheck, CircleX, Trash2 } from "lucide-react";

export interface MatchParticipant {
  userId: number;
  username: string;
  teamSide: "TEAM_A" | "TEAM_B";
  teamPosition: number;
}

export interface MatchRatingChange {
  userId: number;
  username: string;
  ratingBefore: number;
  ratingAfter: number;
  ratingDelta: number;
  winner: boolean;
}

export interface MatchSummary {
  id: number;
  type: "SINGLE" | "DOUBLE";
  playedAt: string;
  winner: "TEAM_A" | "TEAM_B";
  teamAScore: number;
  teamBScore: number;
  participants: MatchParticipant[];
  ratingChanges: MatchRatingChange[];
}

interface MatchesTableProps {
  matches: MatchSummary[];
  highlightedPlayerId?: number | null;
  isAdmin?: boolean;
  onCancelMatch?: (matchId: number) => void;
  cancellingMatchId?: number | null;
}

function formatDateTime(iso: string) {
  const date = new Date(iso);

  return date.toLocaleString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    hourCycle: "h23",
  });
}

function formatDelta(delta: number) {
  return delta > 0 ? `+${delta}` : `${delta}`;
}

function TeamResult({
  participants,
  teamSide,
  won,
  ratingDelta,
  highlightedPlayerId,
}: {
  participants: MatchParticipant[];
  teamSide: "TEAM_A" | "TEAM_B";
  won: boolean;
  ratingDelta?: number;
  highlightedPlayerId?: number | null;
}) {
  const ResultIcon = won ? CircleCheck : CircleX;
  const teamPlayers = participants
    .filter((participant) => participant.teamSide === teamSide)
    .sort((first, second) => first.teamPosition - second.teamPosition);

  return (
    <div className="flex min-w-0 items-center gap-2">
      <span
        role="img"
        aria-label={won ? "Won" : "Lost"}
        className={cn(
          "inline-flex shrink-0 items-center text-xs font-semibold",
          won ? "text-emerald-300" : "text-rose-300"
        )}
      >
        <ResultIcon className="size-3.5" aria-hidden="true" />
      </span>

      {ratingDelta != null && (
        <span
          className={cn(
            "shrink-0 text-xs font-medium tabular-nums",
            ratingDelta > 0
              ? "text-emerald-300"
              : ratingDelta < 0
                ? "text-rose-300"
                : "text-white/40"
          )}
        >
          {formatDelta(ratingDelta)}
        </span>
      )}

      <span className="min-w-0 truncate text-xs text-white">
        {teamPlayers.map((participant, index) => (
          <span key={participant.userId}>
            {index > 0 && " · "}
            <span
              className={
                highlightedPlayerId == null
                  ? undefined
                  : participant.userId === highlightedPlayerId
                    ? "font-bold text-white"
                    : "text-white/70"
              }
            >
              {participant.username}
            </span>
          </span>
        ))}
      </span>
    </div>
  );
}

export function MatchesTable({
  matches,
  highlightedPlayerId = null,
  isAdmin = false,
  onCancelMatch,
  cancellingMatchId = null,
}: MatchesTableProps) {
  if (matches.length === 0) {
    return (
      <div className="dashboard-panel p-3.5 text-xs text-white/60 sm:p-4">
        <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-4 text-center">
          No matches found with the selected filters.
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-panel w-full min-w-0 overflow-hidden p-3.5 sm:p-4">
      <div className="space-y-2 lg:hidden">
        {matches.map((match) => {
          const winningTeam = match.winner;
          const losingTeam = match.winner === "TEAM_A" ? "TEAM_B" : "TEAM_A";
          const winningScore =
            match.winner === "TEAM_A" ? match.teamAScore : match.teamBScore;
          const losingScore =
            match.winner === "TEAM_A" ? match.teamBScore : match.teamAScore;
          const teamADelta = match.ratingChanges.find((change) =>
            match.participants.some(
              (player) =>
                player.teamSide === "TEAM_A" && player.userId === change.userId
            )
          )?.ratingDelta;
          const teamBDelta = match.ratingChanges.find((change) =>
            match.participants.some(
              (player) =>
                player.teamSide === "TEAM_B" && player.userId === change.userId
            )
          )?.ratingDelta;
          const isCancelling = cancellingMatchId === match.id;

          return (
            <article
              key={match.id}
              data-match-card
              className="rounded-xl border border-white/10 bg-black/20 p-3"
            >
              <div className="mb-3 flex min-w-0 items-center justify-between gap-2">
                <span className="min-w-0 truncate text-xs text-white/70 tabular-nums">
                  {formatDateTime(match.playedAt)}
                </span>
                <div className="flex shrink-0 items-center gap-2">
                  <span
                    className={cn(
                      "inline-flex rounded-lg border px-2 py-0.5 text-xs font-medium",
                      match.type === "SINGLE"
                        ? "border-amber-400/40 bg-amber-400/10 text-amber-400"
                        : "border-sky-400/40 bg-sky-400/10 text-sky-400"
                    )}
                  >
                    {match.type === "SINGLE" ? "Single" : "Double"}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-white/85 tabular-nums">
                    <span className="text-emerald-400">{winningScore}</span>
                    <span className="text-white/25">:</span>
                    <span className="text-rose-400">{losingScore}</span>
                  </span>
                </div>
              </div>

              <div className="space-y-2 border-t border-white/[0.07] pt-2">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="w-12 shrink-0 text-xs font-semibold tracking-wide text-white/45 uppercase">
                    Winner
                  </span>
                  <TeamResult
                    participants={match.participants}
                    teamSide={winningTeam}
                    won={true}
                    highlightedPlayerId={highlightedPlayerId}
                    ratingDelta={
                      winningTeam === "TEAM_A" ? teamADelta : teamBDelta
                    }
                  />
                </div>
                <div className="flex min-w-0 items-center gap-2">
                  <span className="w-12 shrink-0 text-xs font-semibold tracking-wide text-white/45 uppercase">
                    Loser
                  </span>
                  <TeamResult
                    participants={match.participants}
                    teamSide={losingTeam}
                    won={false}
                    highlightedPlayerId={highlightedPlayerId}
                    ratingDelta={
                      losingTeam === "TEAM_A" ? teamADelta : teamBDelta
                    }
                  />
                </div>
              </div>

              {isAdmin && (
                <div className="mt-2 flex justify-end border-t border-white/[0.07] pt-1">
                  <button
                    type="button"
                    disabled={isCancelling}
                    onClick={() => onCancelMatch?.(match.id)}
                    title="Cancel match"
                    aria-label={`Cancel match ${match.id}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg p-0 text-red-300/70 transition-colors hover:bg-red-500/10 hover:text-red-300 focus-visible:ring-2 focus-visible:ring-red-300/70 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {isCancelling ? (
                      <span className="text-xs">...</span>
                    ) : (
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>

      <table className="hidden w-full min-w-0 table-fixed border-collapse text-xs leading-5 lg:table">
        <thead>
          <tr className="border-b border-white/10 text-xs font-semibold tracking-wide text-white/55 uppercase">
            <th className="w-40 py-2.5 text-left">Date</th>

            <th className="w-20 py-2.5 text-left">Type</th>

            <th className="min-w-0 py-2.5 text-left">Winner</th>

            <th className="min-w-0 py-2.5 text-left">Loser</th>

            <th className="w-24 py-2.5 text-center whitespace-nowrap">Score</th>

            {isAdmin && (
              <th className="w-16 py-2.5 text-center whitespace-nowrap">
                Actions
              </th>
            )}
          </tr>
        </thead>

        <tbody>
          {matches.map((match) => {
            const teamAPlayers = match.participants.filter(
              (participant) => participant.teamSide === "TEAM_A"
            );

            const teamBPlayers = match.participants.filter(
              (participant) => participant.teamSide === "TEAM_B"
            );

            const winningTeam = match.winner;
            const losingTeam = match.winner === "TEAM_A" ? "TEAM_B" : "TEAM_A";
            const winningScore =
              match.winner === "TEAM_A" ? match.teamAScore : match.teamBScore;
            const losingScore =
              match.winner === "TEAM_A" ? match.teamBScore : match.teamAScore;

            const teamADelta = match.ratingChanges.find((change) =>
              teamAPlayers.some((player) => player.userId === change.userId)
            )?.ratingDelta;

            const teamBDelta = match.ratingChanges.find((change) =>
              teamBPlayers.some((player) => player.userId === change.userId)
            )?.ratingDelta;

            const isCancelling = cancellingMatchId === match.id;

            return (
              <tr
                key={match.id}
                className="border-t border-white/[0.07] text-white/80 transition-colors hover:bg-white/[0.035]"
              >
                <td className="py-2.5 text-left text-xs whitespace-nowrap text-white/60 tabular-nums">
                  {formatDateTime(match.playedAt)}
                </td>

                <td className="py-2.5 text-left whitespace-nowrap">
                  <span
                    className={cn(
                      "inline-flex rounded-lg border px-2 py-0.5 text-xs font-medium",
                      match.type === "SINGLE"
                        ? "border-amber-400/40 bg-amber-400/10 text-amber-400"
                        : "border-sky-400/40 bg-sky-400/10 text-sky-400"
                    )}
                  >
                    {match.type === "SINGLE" ? "Single" : "Double"}
                  </span>
                </td>

                <td className="min-w-0 py-2.5 pr-3">
                  <TeamResult
                    participants={match.participants}
                    teamSide={winningTeam}
                    won={true}
                    highlightedPlayerId={highlightedPlayerId}
                    ratingDelta={
                      winningTeam === "TEAM_A" ? teamADelta : teamBDelta
                    }
                  />
                </td>

                <td className="min-w-0 py-2.5 pr-3">
                  <TeamResult
                    participants={match.participants}
                    teamSide={losingTeam}
                    won={false}
                    highlightedPlayerId={highlightedPlayerId}
                    ratingDelta={
                      losingTeam === "TEAM_A" ? teamADelta : teamBDelta
                    }
                  />
                </td>

                <td className="py-2.5 text-center whitespace-nowrap">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/85 tabular-nums">
                    <span className="text-emerald-400">{winningScore}</span>
                    <span className="text-white/25">:</span>
                    <span className="text-rose-400">{losingScore}</span>
                  </span>
                </td>

                {isAdmin && (
                  <td className="py-2.5 text-center whitespace-nowrap">
                    <button
                      type="button"
                      disabled={isCancelling}
                      onClick={() => onCancelMatch?.(match.id)}
                      title="Cancel match"
                      aria-label={`Cancel match ${match.id}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg p-0 text-red-300/70 transition-colors hover:bg-red-500/10 hover:text-red-300 focus-visible:ring-2 focus-visible:ring-red-300/70 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {isCancelling ? (
                        <span className="text-xs">...</span>
                      ) : (
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
