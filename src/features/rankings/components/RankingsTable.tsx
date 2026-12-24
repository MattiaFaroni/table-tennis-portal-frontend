import type { LeaderboardEntry, RankingType } from "@/api/rankings.api";
import { UserRoundMinus } from "lucide-react";
import { cn } from "@/lib/utils";

import { RankingAvatar } from "./RankingAvatar";

interface RankingsTableProps {
  type: RankingType;
  entries: LeaderboardEntry[];
  rankOffset?: number;
  leaderRating: number;
  currentUserId?: number;
  isAdmin?: boolean;
  togglingUserId?: number | null;
  onDisableUser?: (userId: number, username: string) => void;
}

function getRankStyles(rank: number) {
  switch (rank) {
    case 1:
      return {
        medal: "text-xs leading-none",
        number: "text-xs font-semibold text-yellow-200",
      };

    case 2:
      return {
        medal: "text-xs leading-none",
        number: "text-xs font-semibold text-gray-100",
      };

    case 3:
      return {
        medal: "text-xs leading-none",
        number: "text-xs font-semibold text-amber-200",
      };

    default:
      return {
        medal: "",
        number: "text-xs font-medium text-white/70",
      };
  }
}

function formatGap(currentRating: number, leaderRating: number) {
  const gap = Math.round(leaderRating - currentRating);

  if (gap <= 0) {
    return "—";
  }

  return `-${gap}`;
}

function RankTrend({
  currentRank,
  previousRank,
}: {
  currentRank: number;
  previousRank?: number;
}) {
  if (previousRank == null || previousRank === currentRank) {
    return (
      <span className="inline-flex h-4 w-4 items-center justify-center text-xs text-white/30">
        —
      </span>
    );
  }

  const delta = previousRank - currentRank;
  const isUp = delta > 0;
  const absDelta = Math.abs(delta);

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center gap-0.5 text-xs font-medium",
        isUp ? "text-emerald-300" : "text-red-300"
      )}
      title={
        isUp
          ? `Up ${absDelta} position${absDelta > 1 ? "s" : ""}`
          : `Down ${absDelta} position${absDelta > 1 ? "s" : ""}`
      }
    >
      {isUp ? (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-3 w-3"
        >
          <path d="M12 4l-8 8h5v8h6v-8h5z" />
        </svg>
      ) : (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-3 w-3"
        >
          <path d="M12 20l8-8h-5V4H9v8H4z" />
        </svg>
      )}

      {absDelta}
    </span>
  );
}

export function RankingsTable({
  type,
  entries,
  rankOffset = 0,
  leaderRating,
  currentUserId,
  isAdmin = false,
  togglingUserId = null,
  onDisableUser,
}: RankingsTableProps) {
  if (entries.length === 0) {
    return (
      <div className="dashboard-panel p-3 text-xs text-white/60">
        <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-4 text-center">
          No rankings available yet.
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-panel w-full min-w-0 overflow-hidden p-3">
      <div className="space-y-2 lg:hidden">
        {entries.map((entry, index) => {
          const userId = entry.userId ?? 0;
          const username = entry.username ?? "";
          const rank = rankOffset + index + 1;
          const rating = Math.round(entry.rating ?? 0);
          const matchesWon = entry.matchesWon ?? 0;
          const matchesLost = entry.matchesLost ?? 0;
          const totalMatches = matchesWon + matchesLost;
          const gap = formatGap(rating, leaderRating);
          const isCurrentUser =
            currentUserId != null && userId === currentUserId;
          const isToggling =
            togglingUserId != null && togglingUserId === userId;
          const rankStyles = getRankStyles(rank);
          const medalEmoji =
            rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : null;

          return (
            <article
              key={`${type}-${userId}-${rank}-${index}`}
              data-ranking-card
              aria-current={isCurrentUser ? "true" : undefined}
              className={cn(
                "rounded-xl border border-white/10 bg-black/20 p-3",
                isCurrentUser &&
                  "border-amber-300/60 bg-[linear-gradient(135deg,rgba(252,211,77,0.12),rgba(0,0,0,0.20)_55%)] ring-1 ring-amber-300/10"
              )}
            >
              <div className="flex min-w-0 items-center gap-2">
                <div className="flex shrink-0 items-center gap-1">
                  {rank <= 3 ? (
                    <>
                      <span className={rankStyles.medal}>{medalEmoji}</span>
                      <span className={rankStyles.number}>{rank}</span>
                    </>
                  ) : (
                    <span className={rankStyles.number}>#{rank}</span>
                  )}
                </div>

                <RankTrend
                  currentRank={rank}
                  previousRank={entry.previousRank}
                />

                <RankingAvatar username={username} avatar={entry.avatar} />

                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <span
                    className={cn(
                      "truncate text-xs",
                      isCurrentUser
                        ? "font-semibold text-amber-100"
                        : "text-white/90"
                    )}
                  >
                    {username}
                  </span>
                  {isCurrentUser && (
                    <span className="shrink-0 rounded-full border border-amber-300/30 bg-amber-300/15 px-2 py-0.5 text-xs font-semibold tracking-[0.12em] text-amber-200 uppercase">
                      You
                    </span>
                  )}
                </div>

                <div className="shrink-0 text-right">
                  <div className="text-xs font-semibold tracking-wide text-white/35 uppercase">
                    Rating
                  </div>
                  <span
                    className={cn(
                      "text-sm font-medium tabular-nums",
                      isCurrentUser ? "text-amber-200" : "text-white/85"
                    )}
                  >
                    {rating}
                  </span>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-4 border-t border-white/[0.07] pt-2">
                {[
                  {
                    label: "Wins",
                    value: matchesWon,
                    className: "text-emerald-300/80",
                  },
                  {
                    label: "Losses",
                    value: matchesLost,
                    className: "text-red-300/80",
                  },
                  {
                    label: "Matches",
                    value: totalMatches,
                    className: "text-white/80",
                  },
                  {
                    label: "Gap",
                    value: gap,
                    className: gap === "—" ? "text-white/35" : "text-white/50",
                  },
                ].map((stat) => (
                  <div key={stat.label} className="text-center">
                    <div className="text-xs font-semibold tracking-wide text-white/35 uppercase">
                      {stat.label}
                    </div>
                    <div className={cn("text-xs tabular-nums", stat.className)}>
                      {stat.value}
                    </div>
                  </div>
                ))}
              </div>

              {isAdmin && !isCurrentUser && (
                <div className="mt-2 flex justify-end border-t border-white/[0.07] pt-1">
                  <button
                    type="button"
                    disabled={isCurrentUser || isToggling || !userId}
                    onClick={() => onDisableUser?.(userId, username)}
                    title="Disable user"
                    aria-label={`Disable ${username}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg p-0 text-red-300/70 transition-colors hover:bg-red-500/10 hover:text-red-300 focus-visible:ring-2 focus-visible:ring-red-300/70 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {isToggling ? (
                      <span className="text-xs leading-none">...</span>
                    ) : (
                      <UserRoundMinus
                        className="h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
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
            <th className="w-16 py-2.5 pr-2 text-left">Rank</th>

            <th className="w-10 py-2.5 text-center">{/* Trend */}</th>

            <th className="py-2.5 text-left">Player</th>

            <th className="w-24 py-2.5 text-center">Rating</th>

            <th className="w-16 py-2.5 text-center">Wins</th>

            <th className="w-16 py-2.5 text-center">Losses</th>

            <th className="w-20 py-2.5 text-center">Matches</th>

            <th className="w-20 py-2.5 text-center">Gap</th>

            {isAdmin && <th className="w-20 py-2.5 text-center">Actions</th>}
          </tr>
        </thead>

        <tbody>
          {entries.map((entry, index) => {
            const userId = entry.userId ?? 0;
            const username = entry.username ?? "";
            const rank = rankOffset + index + 1;
            const rating = entry.rating ?? 0;
            const matchesWon = entry.matchesWon ?? 0;
            const matchesLost = entry.matchesLost ?? 0;
            const previousRank = entry.previousRank;

            const isCurrentUser =
              currentUserId != null && userId === currentUserId;

            const isToggling =
              togglingUserId != null && togglingUserId === userId;

            const rankStyles = getRankStyles(rank);

            const roundedRating = Math.round(rating);

            const gap = formatGap(roundedRating, leaderRating);

            const totalMatches = matchesWon + matchesLost;

            const medalEmoji =
              rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : null;

            return (
              <tr
                key={`${type}-${userId}-${rank}-${index}`}
                aria-current={isCurrentUser ? "true" : undefined}
                className={cn(
                  "border-t border-white/[0.07] text-white/80 transition-colors hover:bg-white/[0.035]",
                  isCurrentUser &&
                    "bg-[linear-gradient(90deg,transparent_0%,rgba(252,211,77,0.04)_8%,rgba(252,211,77,0.12)_24%,rgba(252,211,77,0.08)_46%,rgba(252,211,77,0.04)_68%,transparent_92%)]"
                )}
              >
                <td className="py-2.5 pr-2 text-left">
                  <div className="flex items-center gap-1">
                    {rank <= 3 ? (
                      <>
                        <span className={rankStyles.medal}>{medalEmoji}</span>

                        <span className={rankStyles.number}>{rank}</span>
                      </>
                    ) : (
                      <>
                        <span className="inline-block w-3.5 text-xs leading-none" />

                        <span className={rankStyles.number}>{rank}</span>
                      </>
                    )}
                  </div>
                </td>

                <td className="py-2.5 text-center">
                  <RankTrend currentRank={rank} previousRank={previousRank} />
                </td>

                <td className="py-2.5 text-left">
                  <div className="flex min-w-0 items-center gap-3">
                    <RankingAvatar username={username} avatar={entry.avatar} />

                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className={cn(
                          "truncate text-xs",
                          isCurrentUser
                            ? "font-semibold text-amber-100"
                            : "text-white/90"
                        )}
                      >
                        {username}
                      </span>

                      {isCurrentUser && (
                        <span className="shrink-0 rounded-full border border-amber-300/30 bg-amber-300/15 px-2 py-0.5 text-xs font-semibold tracking-[0.12em] text-amber-200 uppercase">
                          You
                        </span>
                      )}
                    </div>
                  </div>
                </td>

                <td className="py-2.5 text-center">
                  <span
                    className={cn(
                      "text-xs font-medium tabular-nums",
                      isCurrentUser ? "text-amber-200" : "text-white/85"
                    )}
                  >
                    {roundedRating}
                  </span>
                </td>

                <td className="py-2.5 text-center">
                  <span className="text-xs text-emerald-300/80 tabular-nums">
                    {matchesWon}
                  </span>
                </td>

                <td className="py-2.5 text-center">
                  <span className="text-xs text-red-300/80 tabular-nums">
                    {matchesLost}
                  </span>
                </td>

                <td className="py-2.5 text-center">
                  <span className="text-xs font-medium text-white/80 tabular-nums">
                    {totalMatches}
                  </span>
                </td>

                <td className="py-2.5 text-center">
                  <span
                    className={cn(
                      "text-xs tabular-nums",
                      gap === "—" ? "text-white/35" : "text-white/50"
                    )}
                  >
                    {gap}
                  </span>
                </td>

                {isAdmin && (
                  <td className="py-2.5 text-center whitespace-nowrap">
                    {!isCurrentUser && (
                      <button
                        type="button"
                        disabled={isToggling || !userId}
                        onClick={() => onDisableUser?.(userId, username)}
                        title="Disable user"
                        aria-label={`Disable ${username}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg p-0 text-red-300/70 transition-colors hover:bg-red-500/10 hover:text-red-300 focus-visible:ring-2 focus-visible:ring-red-300/70 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {isToggling ? (
                          <span className="text-xs leading-none">...</span>
                        ) : (
                          <UserRoundMinus
                            className="h-4 w-4 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    )}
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
