export interface RatingPoint {
  matchId: number;
  playedAt: string;
  ratingAfter: number;
}

export interface AggregatedRatingPoint {
  playedAt: string;
  ratingAfter: number;
  matchesInBucket: number;
}

export type StreakType = "WIN" | "LOSS" | "NONE";

export function normalizeRatingPoints(
  points:
    | {
        matchId?: number;
        playedAt?: string;
        ratingAfter?: number;
      }[]
    | undefined
): RatingPoint[] {
  return (
    points?.flatMap((point) =>
      point.matchId !== undefined &&
      point.playedAt !== undefined &&
      point.ratingAfter !== undefined
        ? [
            {
              matchId: point.matchId,
              playedAt: point.playedAt,
              ratingAfter: point.ratingAfter,
            },
          ]
        : []
    ) ?? []
  );
}

export function getCurrentWeekRange(now = new Date()) {
  const mondayOffset = now.getDay() === 0 ? -6 : 1 - now.getDay();
  const start = new Date(now);
  start.setDate(now.getDate() + mondayOffset);
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);

  return { start, end };
}

export function getPointsInRange(
  points: RatingPoint[],
  start: Date,
  end: Date
) {
  const startMs = start.getTime();
  const endMs = end.getTime();

  return points.filter((point) => {
    const playedAtMs = new Date(point.playedAt).getTime();
    return playedAtMs >= startMs && playedAtMs <= endMs;
  });
}

export function getLowestRating(points: RatingPoint[], fallback: number) {
  return points.length === 0
    ? fallback
    : Math.min(...points.map((point) => point.ratingAfter), fallback);
}

export function getDeltaForMatch(allPoints: RatingPoint[], point: RatingPoint) {
  const index = allPoints.findIndex(
    (candidate) =>
      candidate.matchId === point.matchId &&
      candidate.playedAt === point.playedAt &&
      candidate.ratingAfter === point.ratingAfter
  );

  if (index <= 0) {
    return 0;
  }

  return point.ratingAfter - allPoints[index - 1]!.ratingAfter;
}

export function getWeeklyElo(
  allPoints: RatingPoint[],
  weeklyPoints: RatingPoint[]
) {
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

export function getWeeklyEloLabel(weeklyElo: number) {
  if (weeklyElo === 0) {
    return "No change";
  }

  return weeklyElo > 0 ? `+${weeklyElo}` : `${weeklyElo}`;
}

export function getStreak(points: RatingPoint[]) {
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
    } else if (type === result) {
      count += 1;
    } else {
      break;
    }
  }

  return { type, count };
}

export function aggregateRatingPoints(
  points: RatingPoint[],
  bucketCount = 50
): AggregatedRatingPoint[] {
  if (points.length === 0) {
    return [];
  }

  const sortedPoints = [...points].sort(
    (a, b) => new Date(a.playedAt).getTime() - new Date(b.playedAt).getTime()
  );

  const safeBucketCount = Math.min(
    Math.max(bucketCount, 2),
    sortedPoints.length
  );

  const bucketSize = sortedPoints.length / safeBucketCount;

  const aggregatedPoints: AggregatedRatingPoint[] = [];

  for (let bucketIndex = 0; bucketIndex < safeBucketCount; bucketIndex += 1) {
    const start = Math.floor(bucketIndex * bucketSize);

    const end = Math.min(
      Math.floor((bucketIndex + 1) * bucketSize),
      sortedPoints.length
    );

    const bucket = sortedPoints.slice(start, Math.max(start + 1, end));

    if (bucket.length === 0) {
      continue;
    }

    const lastPoint = bucket[bucket.length - 1];

    if (!lastPoint) {
      continue;
    }

    aggregatedPoints.push({
      playedAt: lastPoint.playedAt,
      ratingAfter: lastPoint.ratingAfter,
      matchesInBucket: bucket.length,
    });
  }

  return aggregatedPoints;
}
