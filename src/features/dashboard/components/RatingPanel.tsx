import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { EmptyChart } from "./EmptyChart";

interface RatingPoint {
  playedAt: string;
  ratingAfter: number;
  matchesInBucket: number;
}

interface RatingPanelProps {
  title: string;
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

export function RatingPanel({
  title,
  current,
  peak,
  lowest,
  points,
}: RatingPanelProps) {
  const hasData = Boolean(points && points.length > 0);

  const chartData =
    points?.map((point) => ({
      timestamp: new Date(point.playedAt).getTime(),
      ratingAfter: point.ratingAfter,
      matchesInBucket: point.matchesInBucket,
      dateLabel: formatDate(point.playedAt),
    })) ?? [];

  const calculatedLowest = hasData
    ? Math.min(...chartData.map((d) => d.ratingAfter), current)
    : current;
  const lowestValue = lowest ?? calculatedLowest;

  let yDomain: [number, number] | undefined;

  if (hasData) {
    const ratings = chartData.map((d) => d.ratingAfter);
    const minRating = Math.min(...ratings);
    const maxRating = Math.max(...ratings);

    const range = maxRating - minRating;
    const padding = Math.max(50, range * 0.1);

    const yMin = Math.floor(minRating - padding);
    const yMax = Math.ceil(maxRating + padding);

    yDomain = [yMin, yMax];
  }

  return (
    <section className="rounded-[1.5rem] border border-white/10 bg-[#0f0f0f] p-5 shadow-[0_0_0_1px_rgba(255,255,255,0.03)]">
      <p className="text-xs text-white/50">Rating chart</p>

      <h2 className="mt-1 text-xs font-semibold text-white/90">{title}</h2>

      <div className="mt-4 rounded-[1.25rem] border border-white/10 bg-[#111111] p-4">
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-2xl bg-white/5 p-3">
            <p className="text-xs text-white/50">Current</p>

            <p className="mt-1 text-xs font-semibold text-white/90">
              {current}
            </p>
          </div>

          <div className="rounded-2xl bg-white/5 p-3">
            <p className="text-xs text-white/50">Peak</p>

            <p className="mt-1 text-xs font-semibold text-white/90">{peak}</p>
          </div>

          <div className="rounded-2xl bg-white/5 p-3">
            <p className="text-xs text-white/50">Lowest</p>

            <p className="mt-1 text-xs font-semibold text-white/90">
              {lowestValue}
            </p>
          </div>
        </div>

        <div className="mt-3 rounded-[1.25rem] border border-white/10 bg-[#151515] p-3">
          {hasData ? (
            <ResponsiveContainer width="100%" height={190}>
              <LineChart
                data={chartData}
                margin={{
                  left: 0,
                  right: 0,
                  top: 10,
                  bottom: 0,
                }}
              >
                <XAxis
                  dataKey="timestamp"
                  type="number"
                  domain={["dataMin", "dataMax"]}
                  tickFormatter={formatAxisDate}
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
                    border: "1px solid rgba(255,255,255,0.12)",
                    padding: "8px 10px",
                    fontSize: 11,
                    color: "#fff",
                  }}
                />

                <Line
                  type="monotone"
                  dataKey="ratingAfter"
                  stroke="#ffffff"
                  strokeWidth={2.5}
                  dot={false}
                  activeDot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <EmptyChart />
          )}
        </div>
      </div>
    </section>
  );
}
