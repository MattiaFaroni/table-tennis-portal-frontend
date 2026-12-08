import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowDown, CircleDot, Trophy } from "lucide-react";

interface RatingPoint {
  playedAt: string;
  ratingAfter: number;
  matchesInBucket: number;
}

interface RatingPanelProps {
  title: string;
  tone: "amber" | "sky";
  current: number;
  peak: number;
  lowest?: number;
  points?: RatingPoint[];
}

function formatDate(iso: string) {
  const date = new Date(iso);

  return date.toLocaleString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatAxisDate(timestamp: number) {
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: "short",
    year: "numeric",
  });
}

function formatEmptyAxisDate(timestamp: number) {
  return new Date(timestamp).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
  });
}

export function RatingPanel({
  title,
  tone,
  current,
  peak,
  lowest,
  points,
}: RatingPanelProps) {
  const [now] = useState(() => new Date());
  const toneStyles = {
    amber: {
      accent: "#fcd34d",
      panel:
        "border-[#718b78]/30 bg-gradient-to-br from-[#19221e] via-[#121916] to-[#0f100f]",
    },
    sky: {
      accent: "#7dd3fc",
      panel:
        "border-[#718b78]/30 bg-gradient-to-br from-[#19221e] via-[#121916] to-[#0f100f]",
    },
  }[tone];
  const hasData = Boolean(points && points.length > 0);

  const chartData =
    points?.map((point) => ({
      timestamp: new Date(point.playedAt).getTime(),
      ratingAfter: point.ratingAfter,
      matchesInBucket: point.matchesInBucket,
      dateLabel: formatDate(point.playedAt),
    })) ?? [];
  const latestPoint = chartData.at(-1);
  const gradientId = `rating-fill-${tone}`;

  const calculatedLowest = hasData
    ? Math.min(...chartData.map((d) => d.ratingAfter), current)
    : current;
  const lowestValue = lowest ?? calculatedLowest;

  let yDomain: [number, number];
  let yTicks: number[] | undefined;

  if (hasData) {
    const ratings = chartData.map((d) => d.ratingAfter);
    const minRating = Math.min(...ratings);
    const maxRating = Math.max(...ratings);

    const range = maxRating - minRating;
    const padding = Math.max(50, range * 0.1);

    const yMin = Math.floor(minRating - padding);
    const yMax = Math.ceil(maxRating + padding);

    yDomain = [yMin, yMax];
  } else {
    yDomain = [900, 1100];
    yTicks = [900, 950, 1000, 1050, 1100];
  }
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  const xDomain: ["dataMin", "dataMax"] | [number, number] = hasData
    ? ["dataMin", "dataMax"]
    : [monthStart.getTime(), monthEnd.getTime()];
  const xTicks = hasData
    ? undefined
    : [...new Set([1, 8, 15, 22, monthEnd.getDate()])].map((day) =>
        new Date(now.getFullYear(), now.getMonth(), day).getTime()
      );
  const renderData = hasData
    ? chartData
    : [
        {
          timestamp: (monthStart.getTime() + monthEnd.getTime()) / 2,
          ratingAfter: 1000,
          matchesInBucket: 0,
          dateLabel: "",
        },
      ];

  return (
    <section
      className={`rounded-[1.5rem] border p-5 shadow-[0_0_0_1px_rgba(255,255,255,0.03),0_16px_40px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.05)] ${toneStyles.panel}`}
    >
      <div className="flex h-6 items-center justify-between">
        <h2
          className="flex items-center gap-2 text-sm font-semibold"
          style={{ color: toneStyles.accent }}
        >
          <span
            aria-hidden="true"
            className="h-4 w-1 rounded-full"
            style={{ backgroundColor: toneStyles.accent }}
          />
          {title}
        </h2>
      </div>

      <div className="mt-2 p-4">
        <div className="grid grid-cols-3 border-y border-white/10">
          <div className="h-[3.75rem] py-2">
            <p className="flex items-center gap-1.5 text-[10px] leading-3 font-medium tracking-wide text-white/55 uppercase">
              <CircleDot
                aria-hidden="true"
                className="size-3"
                style={{ color: toneStyles.accent }}
              />
              Current
            </p>

            <p
              className="mt-1 text-lg leading-6 font-semibold tabular-nums"
              style={{ color: toneStyles.accent }}
            >
              {current}
            </p>
          </div>

          <div className="h-[3.75rem] border-l border-white/10 px-3 py-2">
            <p className="flex items-center gap-1.5 text-[10px] leading-3 font-medium tracking-wide text-white/55 uppercase">
              <Trophy aria-hidden="true" className="size-3 text-white/35" />
              Peak
            </p>

            <p className="mt-1 text-lg leading-6 font-semibold text-white tabular-nums">
              {peak}
            </p>
          </div>

          <div className="h-[3.75rem] border-l border-white/10 px-3 py-2">
            <p className="flex items-center gap-1.5 text-[10px] leading-3 font-medium tracking-wide text-white/55 uppercase">
              <ArrowDown aria-hidden="true" className="size-3 text-white/35" />
              Lowest
            </p>

            <p className="mt-1 text-lg leading-6 font-semibold text-white tabular-nums">
              {lowestValue}
            </p>
          </div>
        </div>

        <div className="relative mt-3 pt-3">
          <ResponsiveContainer width="100%" height={190}>
            <AreaChart
              data={renderData}
              margin={{
                left: 0,
                right: 0,
                top: 10,
                bottom: 0,
              }}
            >
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor={toneStyles.accent}
                    stopOpacity={0.28}
                  />
                  <stop
                    offset="78%"
                    stopColor={toneStyles.accent}
                    stopOpacity={0.04}
                  />
                  <stop
                    offset="100%"
                    stopColor={toneStyles.accent}
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid
                vertical={false}
                stroke="rgba(255,255,255,0.06)"
                strokeDasharray="3 5"
              />
              <XAxis
                dataKey="timestamp"
                type="number"
                domain={xDomain}
                ticks={xTicks}
                tickFormatter={hasData ? formatAxisDate : formatEmptyAxisDate}
                tick={{
                  fill: "#888",
                  fontSize: 11,
                }}
                tickLine={false}
                axisLine={{
                  stroke: "#333",
                }}
              />

              <YAxis
                dataKey="ratingAfter"
                domain={yDomain}
                ticks={yTicks}
                tick={{
                  fill: "#888",
                  fontSize: 11,
                }}
                tickLine={false}
                axisLine={{
                  stroke: "#333",
                }}
                width={40}
              />

              <Tooltip
                cursor={{ stroke: toneStyles.accent, strokeOpacity: 0.28 }}
                formatter={(value) => [`${value}`, "Rating"]}
                labelFormatter={(_label, payload) => {
                  const point = payload?.[0]?.payload as
                    | {
                        dateLabel?: string;
                        matchesInBucket?: number;
                      }
                    | undefined;

                  if (!point) {
                    return "";
                  }

                  return `${point.dateLabel ?? ""} · ${point.matchesInBucket ?? 0} matches`;
                }}
                contentStyle={{
                  backgroundColor: "#111",
                  borderRadius: 12,
                  border: `1px solid ${toneStyles.accent}55`,
                  padding: "8px 10px",
                  fontSize: 11,
                  color: "#fff",
                }}
              />

              <Area
                type="monotone"
                dataKey="ratingAfter"
                stroke={toneStyles.accent}
                strokeWidth={2.5}
                fill={`url(#${gradientId})`}
                dot={false}
                activeDot={{
                  r: 4,
                  fill: toneStyles.accent,
                  stroke: "#111",
                  strokeWidth: 2,
                }}
                isAnimationActive={false}
                hide={!hasData}
              />
              {latestPoint && (
                <ReferenceDot
                  x={latestPoint.timestamp}
                  y={latestPoint.ratingAfter}
                  r={4}
                  fill={toneStyles.accent}
                  stroke="#111"
                  strokeWidth={2}
                  ifOverflow="extendDomain"
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
          {!hasData && (
            <div className="pointer-events-none absolute inset-3 flex items-end justify-center pb-8">
              <span className="rounded-full border border-white/10 bg-[#111]/90 px-3 py-1.5 text-[11px] text-white/50 shadow-lg backdrop-blur-sm">
                No rating data yet
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
