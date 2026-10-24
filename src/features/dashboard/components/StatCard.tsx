import type { ReactNode } from "react";

interface StatCardProps {
  title: string;
  value: string | number;
  rightLabel?: string;
  children?: ReactNode;
}

export function StatCard({
  title,
  value,
  rightLabel,
  children,
}: StatCardProps) {
  return (
    <div className="rounded-[1.5rem] border border-white/10 bg-[#0f0f0f] p-5 shadow-[0_0_0_1px_rgba(255,255,255,0.03)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs text-white/50">{title}</p>

          <p className="mt-1 text-xs font-semibold text-white/90">{value}</p>
        </div>

        {rightLabel && <p className="text-xs text-white/50">{rightLabel}</p>}
      </div>

      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}
