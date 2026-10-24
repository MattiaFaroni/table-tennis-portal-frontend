import { cn } from "@/lib/utils";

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
  isAdmin?: boolean;
  onCancelMatch?: (matchId: number) => void;
  cancellingMatchId?: number | null;
}

function formatDate(iso: string) {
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

function formatTeamPlayers(
  participants: MatchParticipant[],
  teamSide: "TEAM_A" | "TEAM_B"
) {
  return participants
    .filter((participant) => participant.teamSide === teamSide)
    .sort((first, second) => first.teamPosition - second.teamPosition)
    .map((participant) => participant.username)
    .join(" · ");
}

function formatDelta(delta: number) {
  return delta > 0 ? `+${delta}` : `${delta}`;
}

export function MatchesTable({
  matches,
  isAdmin = false,
  onCancelMatch,
  cancellingMatchId = null,
}: MatchesTableProps) {
  if (matches.length === 0) {
    return (
      <div className="rounded-[1.5rem] border border-white/10 bg-[#0f0f0f] p-5 text-sm text-white/60">
        No matches found with the selected filters.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-[1.5rem] border border-white/10 bg-[#0f0f0f] p-5 shadow-[0_0_0_1px_rgba(255,255,255,0.03)]">
      {}
      <table className="w-full min-w-[64rem] table-fixed border-collapse text-sm">
        <thead>
          <tr className="border-b border-white/10 text-xs text-white/50">
            <th className="w-44 py-2 text-left whitespace-nowrap">Date</th>

            <th className="w-24 py-2 text-left whitespace-nowrap">Type</th>

            <th className="min-w-0 py-2 text-left">Team A</th>

            <th className="min-w-0 py-2 text-left">Team B</th>

            <th className="w-28 py-2 text-center whitespace-nowrap">Score</th>

            {isAdmin && (
              <th className="w-16 py-2 text-center whitespace-nowrap">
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

            const teamAWon = match.winner === "TEAM_A";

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
                className="border-t border-white/5 text-white/80 hover:bg-white/5"
              >
                {/* Date */}
                <td className="py-2 text-left whitespace-nowrap">
                  {formatDate(match.playedAt)}
                </td>

                {/* Type */}
                <td className="py-2 text-left whitespace-nowrap">
                  {match.type === "SINGLE" ? "Single" : "Double"}
                </td>

                {/* Team A */}
                <td className="min-w-0 py-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium",
                        teamAWon
                          ? "border-green-500/40 bg-green-500/20 text-green-400"
                          : "border-red-500/40 bg-red-500/20 text-red-400"
                      )}
                    >
                      {teamAWon ? "Won" : "Lost"}
                    </span>

                    <span className="shrink-0 text-white/60">
                      {teamADelta != null ? formatDelta(teamADelta) : ""}
                    </span>

                    <span className="text-white/90">
                      {formatTeamPlayers(match.participants, "TEAM_A")}
                    </span>
                  </div>
                </td>

                {/* Team B */}
                <td className="min-w-0 py-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium",
                        !teamAWon
                          ? "border-green-500/40 bg-green-500/20 text-green-400"
                          : "border-red-500/40 bg-red-500/20 text-red-400"
                      )}
                    >
                      {!teamAWon ? "Won" : "Lost"}
                    </span>

                    <span className="shrink-0 text-white/60">
                      {teamBDelta != null ? formatDelta(teamBDelta) : ""}
                    </span>

                    <span className="text-white/90">
                      {formatTeamPlayers(match.participants, "TEAM_B")}
                    </span>
                  </div>
                </td>

                {/* Score */}
                <td className="py-2 text-center text-sm whitespace-nowrap text-white/80">
                  {match.teamAScore} - {match.teamBScore}
                </td>

                {/* Actions */}
                {isAdmin && (
                  <td className="py-2 text-center whitespace-nowrap">
                    <button
                      type="button"
                      disabled={isCancelling}
                      onClick={() => onCancelMatch?.(match.id)}
                      title="Cancel match"
                      aria-label={`Cancel match ${match.id}`}
                      className="inline-flex h-5 w-5 items-center justify-center rounded-full p-0 text-red-400 transition hover:bg-red-500/10 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {isCancelling ? (
                        <span className="text-[10px]">...</span>
                      ) : (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          className="h-4 w-4"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M3 6h18"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M8 6V4h8v2"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M19 6l-1 14H6L5 6"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M10 11v5M14 11v5"
                          />
                        </svg>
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
