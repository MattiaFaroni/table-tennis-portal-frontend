import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  Flame,
  CalendarDays,
  Minus,
  TrendingDown,
  TrendingUp,
  UserRound,
  Users,
  X,
  ZoomIn,
  type LucideIcon,
} from "lucide-react";
import type { components } from "@/api/schema";
import { getAvatar } from "@/lib/avatar";
import { cn } from "@/lib/utils";
import { RatingPanel } from "@/features/dashboard/components/RatingPanel";
import { UserAvatar } from "@/features/dashboard/components/UserAvatar";

import {
  aggregateRatingPoints,
  type RatingPoint,
} from "@/features/dashboard/hooks/aggregateRatingPoints";

type UserProfile = components["schemas"]["UserProfileResponse"];
type RatingChart = components["schemas"]["RatingChartResponse"];
type StreakType = "WIN" | "LOSS" | "NONE";
type ViewMode = "SINGLE" | "DOUBLE";

function formatMatchDate(playedAt?: string) {
  if (!playedAt) {
    return "Date unavailable";
  }

  const date = new Date(playedAt);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : date.toLocaleString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
}

interface UserProfileCardProps {
  user: UserProfile;
  singleChart?: RatingChart;
  doubleChart?: RatingChart;
}

export function UserProfileCard({
  user,
  singleChart,
  doubleChart,
}: UserProfileCardProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("SINGLE");
  const [isAvatarOpen, setIsAvatarOpen] = useState(false);

  const avatar = getAvatar(user.avatar);
  const username = user.username ?? "Unknown user";

  useEffect(() => {
    if (!isAvatarOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsAvatarOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isAvatarOpen]);

  const singleElo = user.singleElo ?? 0;
  const doubleElo = user.doubleElo ?? 0;

  const totalSingleMatches = user.totalSingleMatches ?? 0;
  const totalDoubleMatches = user.totalDoubleMatches ?? 0;

  const singleWins = user.singleWins ?? 0;
  const doubleWins = user.doubleWins ?? 0;

  const singleLosses =
    singleWins > 0 && totalSingleMatches >= singleWins
      ? totalSingleMatches - singleWins
      : 0;

  const doubleLosses =
    doubleWins > 0 && totalDoubleMatches >= doubleWins
      ? totalDoubleMatches - doubleWins
      : 0;

  const singleWinRate = user.singleWinRate ?? 0;
  const doubleWinRate = user.doubleWinRate ?? 0;

  const singlePeak = singleChart?.peakRating ?? singleElo;
  const doublePeak = doubleChart?.peakRating ?? doubleElo;

  const singleRawPoints: RatingPoint[] =
    singleChart?.points
      ?.filter(
        (point) =>
          point.matchId !== undefined &&
          point.playedAt !== undefined &&
          point.ratingAfter !== undefined
      )
      .map((point) => ({
        matchId: point.matchId as number,
        playedAt: point.playedAt as string,
        ratingAfter: point.ratingAfter as number,
      })) ?? [];

  const doubleRawPoints: RatingPoint[] =
    doubleChart?.points
      ?.filter(
        (point) =>
          point.matchId !== undefined &&
          point.playedAt !== undefined &&
          point.ratingAfter !== undefined
      )
      .map((point) => ({
        matchId: point.matchId as number,
        playedAt: point.playedAt as string,
        ratingAfter: point.ratingAfter as number,
      })) ?? [];

  const singlePoints = aggregateRatingPoints(singleRawPoints, 50);
  const doublePoints = aggregateRatingPoints(doubleRawPoints, 50);

  const now = new Date();
  const dayOfWeek = now.getDay();
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() + mondayOffset);
  startOfWeek.setHours(0, 0, 0, 0);

  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 6);
  endOfWeek.setHours(23, 59, 59, 999);

  const startOfWeekMs = startOfWeek.getTime();
  const endOfWeekMs = endOfWeek.getTime();

  const singleWeeklyPoints = singleRawPoints.filter((point) => {
    const playedAtMs = new Date(point.playedAt).getTime();
    return playedAtMs >= startOfWeekMs && playedAtMs <= endOfWeekMs;
  });

  const doubleWeeklyPoints = doubleRawPoints.filter((point) => {
    const playedAtMs = new Date(point.playedAt).getTime();
    return playedAtMs >= startOfWeekMs && playedAtMs <= endOfWeekMs;
  });

  const singleWeeklyElo = getWeeklyElo(singleRawPoints, singleWeeklyPoints);
  const doubleWeeklyElo = getWeeklyElo(doubleRawPoints, doubleWeeklyPoints);

  const singleStreak = getStreak(singleRawPoints);
  const doubleStreak = getStreak(doubleRawPoints);

  const singleLowest =
    singleRawPoints.length > 0
      ? Math.min(...singleRawPoints.map((p) => p.ratingAfter), singleElo)
      : singleElo;
  const doubleLowest =
    doubleRawPoints.length > 0
      ? Math.min(...doubleRawPoints.map((p) => p.ratingAfter), doubleElo)
      : doubleElo;

  const currentElo = viewMode === "SINGLE" ? singleElo : doubleElo;
  const currentPeak = viewMode === "SINGLE" ? singlePeak : doublePeak;
  const currentLowest = viewMode === "SINGLE" ? singleLowest : doubleLowest;
  const currentPoints = viewMode === "SINGLE" ? singlePoints : doublePoints;
  const currentStreak = viewMode === "SINGLE" ? singleStreak : doubleStreak;
  const currentWeeklyElo =
    viewMode === "SINGLE" ? singleWeeklyElo : doubleWeeklyElo;
  const currentLastMatch =
    viewMode === "SINGLE" ? user.lastSingleMatch : user.lastDoubleMatch;
  return (
    <>
      <div className="flex h-full max-h-screen flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0f0f0f] p-3.5 shadow-[0_0_0_1px_rgba(255,255,255,0.03)] sm:p-4">
        <div className="grid min-h-0 flex-1 gap-4 overflow-hidden lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
          <div className="flex min-h-0 flex-col overflow-hidden">
            <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[1.5rem] border border-violet-400/25 bg-[radial-gradient(ellipse_at_12%_0%,rgba(167,139,250,0.12),transparent_46%),linear-gradient(135deg,#171717_0%,#0f0f0f_62%)] p-3 shadow-[0_0_0_1px_rgba(255,255,255,0.03),0_12px_32px_rgba(0,0,0,0.18)]">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h2 className="flex min-w-0 items-center gap-1.5 text-left text-sm font-semibold tracking-tight text-white">
                    <span aria-hidden="true" className="shrink-0 text-sm">
                      🏓
                    </span>
                    <span className="truncate">{username || "—"}</span>
                  </h2>
                  <div
                    className="relative mt-3 inline-grid w-fit grid-cols-2 items-center gap-1 rounded-xl border border-white/10 bg-white/5 p-1"
                    aria-label="Match type"
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-lg border transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                        viewMode === "SINGLE"
                          ? "translate-x-0 border-amber-400/40 bg-[linear-gradient(145deg,rgba(251,191,36,0.18),#0f0f0f_85%)] shadow-[0_0_14px_rgba(251,191,36,0.18)]"
                          : "translate-x-full border-sky-400/40 bg-[linear-gradient(145deg,rgba(56,189,248,0.18),#0f0f0f_85%)] shadow-[0_0_14px_rgba(56,189,248,0.18)]"
                      )}
                    />
                    <button
                      type="button"
                      onClick={() => setViewMode("SINGLE")}
                      aria-pressed={viewMode === "SINGLE"}
                      className={cn(
                        "relative z-10 inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-300 ease-in-out",
                        viewMode === "SINGLE"
                          ? "text-amber-400"
                          : "text-white/60 hover:text-white"
                      )}
                    >
                      <UserRound aria-hidden="true" className="size-3.5" />
                      Single
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode("DOUBLE")}
                      aria-pressed={viewMode === "DOUBLE"}
                      className={cn(
                        "relative z-10 inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-300 ease-in-out",
                        viewMode === "DOUBLE"
                          ? "text-sky-400"
                          : "text-white/60 hover:text-white"
                      )}
                    >
                      <Users aria-hidden="true" className="size-3.5" />
                      Double
                    </button>
                  </div>
                </div>

                {avatar ? (
                  <button
                    type="button"
                    onClick={() => setIsAvatarOpen(true)}
                    className="group relative rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-300"
                    aria-label={`View ${username}'s avatar larger`}
                  >
                    <UserAvatar
                      username={username || "user"}
                      avatar={avatar}
                      size="xl"
                      shape="rounded"
                      framed
                    />
                    <span className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-xl bg-black/0 text-white opacity-0 transition group-hover:bg-black/35 group-hover:opacity-100 group-focus-visible:bg-black/35 group-focus-visible:opacity-100">
                      <ZoomIn aria-hidden="true" className="size-5" />
                    </span>
                  </button>
                ) : (
                  <UserAvatar
                    username={username || "user"}
                    size="xl"
                    shape="rounded"
                    framed
                  />
                )}
              </div>

              <dl
                aria-label="Player insights"
                className="mt-3 grid grid-cols-2 border-y border-white/10 [&>div:nth-child(even)]:border-l [&>div:nth-child(even)]:border-white/10"
              >
                <InsightRow
                  label="Win streak"
                  value={getStreakValue(currentStreak)}
                  icon={getStreakIcon(currentStreak)}
                  tone={getStreakTone(currentStreak)}
                />
                <InsightRow
                  label="Weekly Elo"
                  value={getWeeklyEloLabel(currentWeeklyElo)}
                  icon={getWeeklyEloIcon(currentWeeklyElo)}
                  tone={getWeeklyEloTone(currentWeeklyElo)}
                />
              </dl>

              <section
                aria-label="Last match"
                className="mt-3 flex min-h-0 flex-1 flex-col"
              >
                <div className="flex h-full flex-col rounded-xl border border-white/8 bg-black/20 p-2.5">
                  <div className="flex min-h-6 items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <CalendarDays
                        aria-hidden="true"
                        className="size-4 shrink-0 text-violet-200/75"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-white/80">
                          {currentLastMatch
                            ? formatMatchDate(currentLastMatch.playedAt)
                            : "No matches yet"}
                        </p>
                      </div>
                    </div>
                    {currentLastMatch && (
                      <span
                        className={cn(
                          "shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold",
                          currentLastMatch.userWon === true
                            ? "bg-emerald-400/10 text-emerald-200"
                            : currentLastMatch.userWon === false
                              ? "bg-rose-400/10 text-rose-200"
                              : "bg-white/5 text-white/60"
                        )}
                      >
                        {currentLastMatch.userWon === true
                          ? "Won"
                          : currentLastMatch.userWon === false
                            ? "Lost"
                            : "Played"}
                      </span>
                    )}
                  </div>

                  {currentLastMatch && (
                    <div className="grid grid-cols-2 gap-2 pt-2">
                      {currentLastMatch.teammates &&
                        currentLastMatch.teammates.length > 0 && (
                          <div className="min-w-0 rounded-lg bg-white/[0.03] px-2 py-1.5">
                            <p className="text-xs leading-3 font-medium tracking-wide text-white/40 uppercase">
                              Teammate
                            </p>
                            <p className="mt-0.5 truncate text-xs font-medium text-white/80">
                              {currentLastMatch.teammates.join(", ")}
                            </p>
                          </div>
                        )}
                      {currentLastMatch.opponents &&
                        currentLastMatch.opponents.length > 0 && (
                          <div
                            className={cn(
                              "min-w-0 rounded-lg bg-white/[0.03] px-2 py-1.5",
                              !currentLastMatch.teammates?.length &&
                                "col-span-2"
                            )}
                          >
                            <p className="text-xs leading-3 font-medium tracking-wide text-white/40 uppercase">
                              Opponents
                            </p>
                            <p className="mt-0.5 min-w-0 truncate text-xs font-medium text-white/80">
                              {currentLastMatch.opponents.map(
                                (opponent, index) => (
                                  <span key={`${opponent}-${index}`}>
                                    {index > 0 && ", "}
                                    <span
                                      className={
                                        (currentLastMatch.opponents?.length ??
                                          0) > 1
                                          ? "inline-block max-w-[calc(50%-0.25rem)] truncate align-bottom"
                                          : "inline-block max-w-full truncate align-bottom"
                                      }
                                    >
                                      {opponent}
                                    </span>
                                  </span>
                                )
                              )}
                            </p>
                          </div>
                        )}
                    </div>
                  )}

                  {currentLastMatch?.ratingDelta !== undefined && (
                    <div className="mt-2 flex items-center justify-end">
                      <span
                        className={cn(
                          "text-[10px] font-semibold tabular-nums",
                          currentLastMatch.ratingDelta > 0
                            ? "text-emerald-200"
                            : currentLastMatch.ratingDelta < 0
                              ? "text-rose-200"
                              : "text-white/50"
                        )}
                      >
                        {currentLastMatch.ratingDelta > 0 ? "+" : ""}
                        {currentLastMatch.ratingDelta} Elo
                      </span>
                    </div>
                  )}
                </div>
              </section>

              <section
                aria-label="Match statistics"
                className="mt-3 border-t border-white/10 pt-2.5"
              >
                <dl className="grid grid-cols-3 divide-x divide-white/10">
                  <div className="min-w-0 px-2 first:pl-0">
                    <dt className="truncate text-[10px] font-medium text-white/55">
                      Matches
                    </dt>
                    <dd className="mt-1 text-lg leading-5 font-semibold text-white tabular-nums">
                      {viewMode === "SINGLE"
                        ? totalSingleMatches
                        : totalDoubleMatches}
                    </dd>
                  </div>
                  <div className="min-w-0 px-2">
                    <dt className="truncate text-[10px] font-medium text-emerald-200/75">
                      Wins
                    </dt>
                    <dd className="mt-1 text-lg leading-5 font-semibold text-emerald-200 tabular-nums">
                      {viewMode === "SINGLE" ? singleWins : doubleWins}
                    </dd>
                    <p className="mt-1 truncate text-[10px] text-white/45">
                      {(viewMode === "SINGLE"
                        ? singleWinRate
                        : doubleWinRate
                      ).toFixed(0)}
                      % win rate
                    </p>
                  </div>
                  <div className="min-w-0 px-2 last:pr-0">
                    <dt className="truncate text-[10px] font-medium text-rose-200/75">
                      Losses
                    </dt>
                    <dd className="mt-1 text-lg leading-5 font-semibold text-rose-200 tabular-nums">
                      {viewMode === "SINGLE" ? singleLosses : doubleLosses}
                    </dd>
                    <p className="mt-1 truncate text-[10px] text-white/45">
                      {(
                        100 -
                        (viewMode === "SINGLE" ? singleWinRate : doubleWinRate)
                      ).toFixed(0)}
                      % loss rate
                    </p>
                  </div>
                </dl>
              </section>
            </section>
          </div>

          <div className="flex min-h-0 flex-col overflow-hidden">
            <div className="min-h-0 flex-1 overflow-hidden">
              <RatingPanel
                title={`${viewMode === "SINGLE" ? "Single" : "Double"} rating`}
                tone={viewMode === "SINGLE" ? "amber" : "sky"}
                current={currentElo}
                peak={currentPeak}
                lowest={currentLowest}
                points={currentPoints}
              />
            </div>
          </div>
        </div>
      </div>

      {isAvatarOpen &&
        avatar &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label={`${username} avatar preview`}
            onMouseDown={() => setIsAvatarOpen(false)}
          >
            <div
              className="relative max-h-[90vh] max-w-[90vw]"
              onMouseDown={(event) => event.stopPropagation()}
            >
              <img
                src={avatar}
                alt={`${username} avatar enlarged`}
                className="max-h-[85vh] max-w-[90vw] rounded-2xl border border-white/15 object-contain shadow-2xl"
              />
              <button
                type="button"
                onClick={() => setIsAvatarOpen(false)}
                className="absolute -top-2 -right-2 flex size-8 items-center justify-center rounded-full border border-white/15 bg-[#151515] text-white/75 transition hover:bg-white/10 hover:text-white"
                aria-label="Close avatar preview"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

type InsightTone = "win" | "loss" | "positive" | "negative" | "neutral";

function InsightRow({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  icon: LucideIcon;
  tone: InsightTone;
}) {
  const toneClasses: Record<InsightTone, string> = {
    win: "text-amber-200",
    loss: "text-rose-200",
    positive: "text-emerald-200",
    negative: "text-rose-200",
    neutral: "text-white/70",
  };

  return (
    <div className="min-w-0 px-1.5 py-1.5 sm:px-3">
      <dt className="text-xs leading-3 font-medium tracking-wide break-words text-white/55 uppercase">
        {label}
      </dt>
      <dd
        className={`mt-1 flex min-w-0 items-center gap-1 text-xs leading-4 font-semibold tabular-nums ${toneClasses[tone]}`}
      >
        <Icon aria-hidden="true" className="size-3 shrink-0" />
        <span className="min-w-0 break-words">{value}</span>
      </dd>
    </div>
  );
}

function getStreakValue(streak: { type: StreakType; count: number }) {
  if (streak.type === "NONE") {
    return "No streak";
  }

  const resultLabel =
    streak.type === "WIN"
      ? streak.count === 1
        ? "win"
        : "wins"
      : streak.count === 1
        ? "loss"
        : "losses";
  return `${streak.count} ${resultLabel}`;
}

function getStreakIcon(streak: { type: StreakType; count: number }) {
  if (streak.type === "WIN") {
    return Flame;
  }

  return streak.type === "LOSS" ? TrendingDown : Minus;
}

function getStreakTone(streak: {
  type: StreakType;
  count: number;
}): InsightTone {
  if (streak.type === "WIN") {
    return "win";
  }

  return streak.type === "LOSS" ? "loss" : "neutral";
}

function getWeeklyEloIcon(weeklyElo: number) {
  if (weeklyElo > 0) {
    return TrendingUp;
  }

  return weeklyElo < 0 ? TrendingDown : Minus;
}

function getWeeklyEloTone(weeklyElo: number): InsightTone {
  if (weeklyElo > 0) {
    return "positive";
  }

  return weeklyElo < 0 ? "negative" : "neutral";
}

function getDeltaForMatch(allPoints: RatingPoint[], point: RatingPoint) {
  const index = allPoints.findIndex(
    (candidate) =>
      candidate.playedAt === point.playedAt &&
      candidate.ratingAfter === point.ratingAfter
  );

  if (index <= 0) {
    return 0;
  }

  const previousPoint = allPoints[index - 1];

  if (!previousPoint) {
    return 0;
  }

  return point.ratingAfter - previousPoint.ratingAfter;
}

function getWeeklyElo(allPoints: RatingPoint[], weeklyPoints: RatingPoint[]) {
  const firstWeeklyPoint = weeklyPoints.at(0);
  const lastWeeklyPoint = weeklyPoints.at(-1);

  if (!firstWeeklyPoint || !lastWeeklyPoint) {
    return 0;
  }

  const firstRatingBefore =
    firstWeeklyPoint.ratingAfter -
    getDeltaForMatch(allPoints, firstWeeklyPoint);

  return lastWeeklyPoint.ratingAfter - firstRatingBefore;
}

function getWeeklyEloLabel(weeklyElo: number) {
  if (weeklyElo === 0) {
    return "No change";
  }

  return weeklyElo > 0 ? `+${weeklyElo}` : `${weeklyElo}`;
}

function getStreak(points: RatingPoint[]) {
  let type: StreakType = "NONE";
  let count = 0;

  for (let index = points.length - 1; index > 0; index -= 1) {
    const currentPoint = points[index];
    const previousPoint = points[index - 1];

    if (!currentPoint || !previousPoint) {
      continue;
    }

    const ratingDelta = currentPoint.ratingAfter - previousPoint.ratingAfter;

    if (ratingDelta === 0) {
      continue;
    }

    const result: StreakType = ratingDelta > 0 ? "WIN" : "LOSS";

    if (type === "NONE") {
      type = result;
      count = 1;
      continue;
    }

    if (type === result) {
      count += 1;
    } else {
      break;
    }
  }

  return { type, count };
}
