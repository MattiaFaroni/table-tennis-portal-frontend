import { uploadAvatar } from "@/api/users.api";
import { RatingPanel } from "../components/RatingPanel";
import { UserAvatar } from "../components/UserAvatar";
import { useMyProfile } from "../hooks/useMyProfile";
import { useMyRatingChart } from "../hooks/useMyRatingChart";

import {
  aggregateRatingPoints,
  type RatingPoint,
} from "../hooks/aggregateRatingPoints";
import { getAvatar } from "@/lib/avatar";
import {
  BarChart3,
  Flame,
  Minus,
  TrendingDown,
  TrendingUp,
  Users,
  UserRound,
  type LucideIcon,
} from "lucide-react";

type StreakType = "WIN" | "LOSS" | "NONE";

export function DashboardPage() {
  const profileQuery = useMyProfile();

  const singleRatingQuery = useMyRatingChart("SINGLE");

  const doubleRatingQuery = useMyRatingChart("DOUBLE");

  const isLoading =
    profileQuery.isLoading ||
    singleRatingQuery.isLoading ||
    doubleRatingQuery.isLoading;

  const handleUploadAvatar = async (file: File) => {
    await uploadAvatar(file);
    await profileQuery.refetch();
  };

  if (isLoading) {
    return (
      <p className="mt-8 text-xs text-white/60">Loading your dashboard…</p>
    );
  }

  const profile = profileQuery.data?.data;

  const singleChart = singleRatingQuery.data?.data;

  const doubleChart = doubleRatingQuery.data?.data;

  const username = profile?.username ?? "";

  const avatar = getAvatar(profile?.avatar);

  const singleElo = profile?.singleElo ?? 0;
  const doubleElo = profile?.doubleElo ?? 0;

  const totalMatches = profile?.totalMatches ?? 0;

  const totalSingleMatches = profile?.totalSingleMatches ?? 0;

  const totalDoubleMatches = profile?.totalDoubleMatches ?? 0;

  const singleWins = profile?.singleWins ?? 0;
  const doubleWins = profile?.doubleWins ?? 0;

  const singleWinRate = profile?.singleWinRate ?? 0;

  const doubleWinRate = profile?.doubleWinRate ?? 0;

  const singleCurrent = singleChart?.currentRating ?? singleElo;

  const singlePeak = singleChart?.peakRating ?? singleElo;

  const doubleCurrent = doubleChart?.currentRating ?? doubleElo;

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

  const singleLowest =
    singleRawPoints.length > 0
      ? Math.min(...singleRawPoints.map((p) => p.ratingAfter), singleCurrent)
      : singleCurrent;

  const doubleLowest =
    doubleRawPoints.length > 0
      ? Math.min(...doubleRawPoints.map((p) => p.ratingAfter), doubleCurrent)
      : doubleCurrent;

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

  const singleStreak = getStreak(singleRawPoints);
  const doubleStreak = getStreak(doubleRawPoints);

  return (
    <>
      {/* Player profile */}
      <div className="relative isolate mb-2 overflow-hidden rounded-[1.5rem] border border-violet-400/25 bg-gradient-to-br from-violet-400/10 via-[#0f0f0f] to-[#0f0f0f] p-3 shadow-[0_0_0_1px_rgba(167,139,250,0.04),0_16px_40px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.07)]">
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute -top-8 right-4 z-0 h-48 w-64 text-violet-100/[0.13] sm:right-16"
          fill="none"
          viewBox="0 0 256 192"
        >
          <circle cx="190" cy="50" r="32" fill="currentColor" />
          <circle cx="190" cy="50" r="48" stroke="currentColor" />
          <path
            d="M56 35h144a8 8 0 0 1 8 8v90a8 8 0 0 1-8 8H56a8 8 0 0 1-8-8V43a8 8 0 0 1 8-8Z"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M128 35v106M48 80h160M48 96h160"
            stroke="currentColor"
            strokeDasharray="3 5"
            strokeWidth="1.5"
          />
        </svg>

        <div className="relative z-10 flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <h1 className="page-title mt-2">
              👋 Welcome{" "}
              <span className="text-violet-200">{username || "—"}</span>
            </h1>

            <dl
              aria-label="Player insights"
              className="mt-5 grid grid-cols-4 border-y border-violet-200/15 [&>div+div]:border-l [&>div+div]:border-violet-200/15"
            >
              <InsightRow
                label="Single win streak"
                value={getStreakValue(singleStreak)}
                icon={getStreakIcon(singleStreak)}
                tone={getStreakTone(singleStreak)}
              />
              <InsightRow
                label="Single weekly Elo"
                value={singleWeeklyEloLabel}
                icon={getWeeklyEloIcon(singleWeeklyElo)}
                tone={getWeeklyEloTone(singleWeeklyElo)}
              />
              <InsightRow
                label="Double win streak"
                value={getStreakValue(doubleStreak)}
                icon={getStreakIcon(doubleStreak)}
                tone={getStreakTone(doubleStreak)}
              />
              <InsightRow
                label="Double weekly Elo"
                value={doubleWeeklyEloLabel}
                icon={getWeeklyEloIcon(doubleWeeklyElo)}
                tone={getWeeklyEloTone(doubleWeeklyElo)}
              />
            </dl>
          </div>

          <UserAvatar
            username={username || "user"}
            avatar={avatar}
            size="2xl"
            shape="rounded"
            framed
            onUpload={handleUploadAvatar}
          />
        </div>
      </div>

      <div className="mb-2 grid items-stretch gap-2 md:grid-cols-3">
        <MatchCategoryCard
          title="Single"
          icon={UserRound}
          tone="amber"
          elo={singleElo}
          matches={totalSingleMatches}
          wins={singleWins}
          winRate={singleWinRate}
        />
        <MatchCategoryCard
          title="General matches"
          icon={BarChart3}
          tone="violet"
          total={totalMatches}
          singles={totalSingleMatches}
          doubles={totalDoubleMatches}
        />
        <MatchCategoryCard
          title="Double"
          icon={Users}
          tone="sky"
          elo={doubleElo}
          matches={totalDoubleMatches}
          wins={doubleWins}
          winRate={doubleWinRate}
        />
      </div>

      {/* Rating charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <RatingPanel
          title="Single rating"
          tone="amber"
          current={singleCurrent}
          peak={singlePeak}
          lowest={singleLowest}
          points={singlePoints}
        />

        <RatingPanel
          title="Double rating"
          tone="sky"
          current={doubleCurrent}
          peak={doublePeak}
          lowest={doubleLowest}
          points={doublePoints}
        />
      </div>

      {!hasSingleRatingData && !hasDoubleRatingData && (
        <p className="mt-3 text-xs text-white/35">
          No rating data available yet. Play some matches to see your rating
          evolve.
        </p>
      )}
    </>
  );
}

function MatchCategoryCard({
  title,
  icon: Icon,
  tone,
  elo,
  matches,
  wins,
  winRate,
  total,
  singles,
  doubles,
}: {
  title: string;
  icon: LucideIcon;
  tone: "amber" | "sky" | "violet";
  elo?: number;
  matches?: number;
  wins?: number;
  winRate?: number;
  total?: number;
  singles?: number;
  doubles?: number;
}) {
  const toneClasses = {
    amber:
      "border-amber-400/25 bg-gradient-to-br from-amber-400/10 via-[#0f0f0f] to-[#0f0f0f] text-amber-200",
    sky: "border-sky-400/25 bg-gradient-to-br from-sky-400/10 via-[#0f0f0f] to-[#0f0f0f] text-sky-200",
    violet:
      "border-violet-400/25 bg-gradient-to-br from-violet-400/10 via-[#0f0f0f] to-[#0f0f0f] text-violet-200",
  } as const;

  return (
    <section
      className={`flex h-full flex-col rounded-[1.5rem] border p-3 shadow-[0_0_0_1px_rgba(255,255,255,0.03)] ${toneClasses[tone]}`}
    >
      <div className="flex items-center gap-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-black/25">
          <Icon aria-hidden="true" className="size-4" />
        </span>
        <h2 className="text-sm font-semibold text-white/90">{title}</h2>
      </div>

      <dl className="mt-2">
        {total !== undefined ? (
          <>
            <MatchStatRow label="Total matches" value={total} prominent />
            <MatchStatRow label="Single" value={singles ?? 0} />
            <MatchStatRow label="Double" value={doubles ?? 0} />
          </>
        ) : (
          <>
            <MatchStatRow label="Elo" value={elo ?? 0} prominent />
            <MatchStatRow label="Matches" value={matches ?? 0} />
            <MatchStatRow label="Wins" value={wins ?? 0} />
            <MatchStatRow
              label="Win rate"
              value={`${(winRate ?? 0).toFixed(0)}%`}
            />
          </>
        )}
      </dl>
    </section>
  );
}

function MatchStatRow({
  label,
  value,
  prominent = false,
}: {
  label: string;
  value: string | number;
  prominent?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-white/10 py-1.5 last:border-0">
      <dt className="text-xs text-white/55">{label}</dt>
      <dd
        className={
          prominent
            ? "text-lg font-semibold text-white"
            : "text-sm font-medium text-white/90"
        }
      >
        {value}
      </dd>
    </div>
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

type BadgeTone = "win" | "loss" | "positive" | "negative" | "neutral";

function InsightRow({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  icon: LucideIcon;
  tone: BadgeTone;
}) {
  const toneClasses: Record<BadgeTone, string> = {
    win: "text-amber-200",
    loss: "text-rose-200",
    positive: "text-emerald-200",
    negative: "text-rose-200",
    neutral: "text-white/70",
  };

  return (
    <div className="min-w-0 px-1.5 py-1.5 first:rounded-l-lg last:rounded-r-lg sm:px-3">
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

function getStreakTone(streak: { type: StreakType; count: number }): BadgeTone {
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

function getWeeklyEloTone(weeklyElo: number): BadgeTone {
  if (weeklyElo > 0) {
    return "positive";
  }

  return weeklyElo < 0 ? "negative" : "neutral";
}
