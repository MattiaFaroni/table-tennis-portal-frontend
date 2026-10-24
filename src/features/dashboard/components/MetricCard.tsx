interface MetricCardProps {
  title: string;
  value: string | number;
  footer?: string;
}

export function MetricCard({ title, value, footer }: MetricCardProps) {
  return (
    <div className="rounded-[1.5rem] border border-white/10 bg-[#0f0f0f] p-5 shadow-[0_0_0_1px_rgba(255,255,255,0.03)]">
      <p className="text-xs text-white/50">{title}</p>

      <div className="mt-2 flex items-end justify-between gap-4">
        <p className="text-xs font-semibold text-white/90">{value}</p>

        {footer && <p className="text-xs text-white/50">{footer}</p>}
      </div>
    </div>
  );
}
