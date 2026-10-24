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
