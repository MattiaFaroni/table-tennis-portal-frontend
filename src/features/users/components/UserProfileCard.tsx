import { useEffect, useState } from "react";
import { X, ZoomIn } from "lucide-react";
import type { components } from "@/api/schema";
import { getAvatar } from "@/lib/avatar";
import { cn } from "@/lib/utils";
import { MetricCard } from "@/features/dashboard/components/MetricCard";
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

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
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

  const hasSingleRatingData = singleRawPoints.length > 0;
  const hasDoubleRatingData = doubleRawPoints.length > 0;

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

  const singleWeeklyEloLabel = getWeeklyEloLabel(singleWeeklyElo);
  const doubleWeeklyEloLabel = getWeeklyEloLabel(doubleWeeklyElo);

  const singleWeeklyEloBgClass = getWeeklyEloBackgroundClass(singleWeeklyElo);
  const doubleWeeklyEloBgClass = getWeeklyEloBackgroundClass(doubleWeeklyElo);

  const singleWeeklyEloTextClass = getWeeklyEloTextClass(singleWeeklyElo);
  const doubleWeeklyEloTextClass = getWeeklyEloTextClass(doubleWeeklyElo);

  const singleStreak = getStreak(singleRawPoints);
  const doubleStreak = getStreak(doubleRawPoints);

  const singleStreakLabel = getStreakLabel("Single", singleStreak);
  const doubleStreakLabel = getStreakLabel("Double", doubleStreak);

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
  const currentWins = viewMode === "SINGLE" ? singleWins : doubleWins;
  const currentLosses = viewMode === "SINGLE" ? singleLosses : doubleLosses;
  const currentWinRate = viewMode === "SINGLE" ? singleWinRate : doubleWinRate;
  const currentStreakLabel =
    viewMode === "SINGLE" ? singleStreakLabel : doubleStreakLabel;
  const currentWeeklyEloLabel =
    viewMode === "SINGLE" ? singleWeeklyEloLabel : doubleWeeklyEloLabel;
  const currentWeeklyEloBgClass =
    viewMode === "SINGLE" ? singleWeeklyEloBgClass : doubleWeeklyEloBgClass;
  const currentWeeklyEloTextClass =
    viewMode === "SINGLE" ? singleWeeklyEloTextClass : doubleWeeklyEloTextClass;
  const currentTotalMatches =
    viewMode === "SINGLE" ? totalSingleMatches : totalDoubleMatches;
  const hasRatingData =
    viewMode === "SINGLE" ? hasSingleRatingData : hasDoubleRatingData;

  return (
    <>
      <div className="flex h-full max-h-screen flex-col overflow-hidden rounded-[1.5rem] border border-white/10 bg-[#0f0f0f] p-5 shadow-[0_0_0_1px_rgba(255,255,255,0.03)]">
        <div className="grid flex-1 gap-4 overflow-hidden lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
          <div className="flex flex-col gap-4 overflow-hidden">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs text-white/40">Profile</p>

                <h1 className="mt-1 truncate text-3xl font-semibold text-white">
                  {username || "—"}
                </h1>

                <p className="mt-1 text-[10px] tracking-[0.12em] text-white/50 uppercase">
                  {user.role ?? "USER"}
                </p>
              </div>

              <button
                type="button"
                onClick={() => avatar && setIsAvatarOpen(true)}
                disabled={!avatar}
                className="group relative h-24 w-24 shrink-0 rounded-full disabled:cursor-default"
                aria-label={`Open avatar of ${username}`}
              >
                <div className="h-24 w-24 [&_img]:h-24 [&_img]:w-24 [&_svg]:h-24 [&_svg]:w-24 [&>div]:h-24 [&>div]:w-24">
                  <UserAvatar
                    username={username || "user"}
                    avatar={avatar}
                    size="xl"
                  />
                </div>

                {avatar && (
                  <span className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-full bg-black/0 text-white opacity-0 transition group-hover:bg-black/35 group-hover:opacity-100">
                    <ZoomIn className="h-6 w-6" />
                  </span>
                )}
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-white/8 px-3 py-1 text-xs text-white/70">
                {currentStreakLabel}
              </span>

              <span
                className={cn(
                  "rounded-full px-3 py-1 text-xs",
                  currentWeeklyEloBgClass,
                  currentWeeklyEloTextClass
                )}
              >
                Weekly Elo: {currentWeeklyEloLabel}
              </span>
            </div>

            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/5 p-1">
              <button
                type="button"
                onClick={() => setViewMode("SINGLE")}
                className={cn(
                  "rounded-full px-4 py-2 text-xs transition",
                  viewMode === "SINGLE"
                    ? "bg-white text-black"
                    : "text-white/70 hover:text-white"
                )}
              >
                Single
              </button>

              <button
                type="button"
                onClick={() => setViewMode("DOUBLE")}
                className={cn(
                  "rounded-full px-4 py-2 text-xs transition",
                  viewMode === "DOUBLE"
                    ? "bg-white text-black"
                    : "text-white/70 hover:text-white"
                )}
              >
                Double
              </button>
            </div>

            <div className="flex flex-1 flex-col gap-3">
              <MetricCard
                title="Total matches"
                value={currentTotalMatches}
                footer={
                  viewMode === "SINGLE"
                    ? `${totalSingleMatches} S`
                    : `${totalDoubleMatches} D`
                }
              />

              <div className="grid grid-cols-2 gap-3">
                <MetricCard
                  title="Wins"
                  value={currentWins}
                  footer={`${currentWinRate.toFixed(0)}% win rate`}
                />

                <MetricCard
                  title="Losses"
                  value={currentLosses}
                  footer={`${(100 - currentWinRate).toFixed(0)}% loss rate`}
                />
              </div>
            </div>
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

            {!hasRatingData && (
              <p className="mt-2 text-xs text-white/35">
                No rating data available yet.
              </p>
            )}
          </div>
        </div>
      </div>

      {isAvatarOpen && avatar && (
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
              className="absolute -top-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-[#151515] text-white/75 transition hover:bg-white/10 hover:text-white"
              aria-label="Close avatar preview"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        </div>
      )}
    </>
  );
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

function getWeeklyEloBackgroundClass(weeklyElo: number) {
  if (weeklyElo <= -50) {
    return "bg-rose-600/90";
  }

  if (weeklyElo < 0) {
    return "bg-rose-500/70";
  }

  if (weeklyElo === 0) {
    return "bg-white/8";
  }

  if (weeklyElo < 50) {
    return "bg-emerald-500/60";
  }

  return "bg-emerald-600/90";
}

function getWeeklyEloTextClass(weeklyElo: number) {
  return weeklyElo === 0 ? "text-white/70" : "text-white";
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

function getStreakLabel(
  matchType: "Single" | "Double",
  streak: { type: StreakType; count: number }
) {
  if (streak.type === "NONE") {
    return `${matchType}: No Streak`;
  }

  const resultLabel = streak.type === "WIN" ? "Win" : "Loss";
  return `${matchType} ${resultLabel} Streak: ${streak.count}`;
}
