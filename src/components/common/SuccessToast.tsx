import { useEffect, useState } from "react";
import { CheckCircle2, X } from "lucide-react";

interface SuccessToastProps {
  title: string;
  description: string;
  onClose: () => void;
}

export function SuccessToast({
  title,
  description,
  onClose,
}: SuccessToastProps) {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => setIsExiting(true), 2200);
    return () => window.clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (!isExiting) {
      return;
    }

    const timeout = window.setTimeout(onClose, 240);
    return () => window.clearTimeout(timeout);
  }, [isExiting, onClose]);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-50 grid items-start justify-items-center px-4 pt-4"
      aria-live="polite"
      aria-atomic="true"
    >
      <div
        role="status"
        className={`success-toast pointer-events-auto ${isExiting ? "success-toast-exit" : "success-toast-enter"} relative flex w-full max-w-sm items-start gap-3 overflow-hidden rounded-2xl border border-emerald-300/20 bg-[#111411]/95 p-4 text-white shadow-[0_16px_48px_rgba(0,0,0,0.5)] backdrop-blur-xl`}
      >
        <div className="absolute inset-y-0 left-0 w-1 bg-emerald-300" />
        <div className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full border border-emerald-300/25 bg-emerald-300/10 text-emerald-200">
          <CheckCircle2 className="size-5" aria-hidden="true" />
        </div>

        <div className="min-w-0 flex-1 pt-0.5">
          <p className="text-[9px] font-semibold tracking-[0.16em] text-emerald-200/75 uppercase">
            Completed successfully
          </p>
          <p className="mt-1 text-sm font-semibold text-white">{title}</p>
          <p className="mt-1 text-xs leading-relaxed text-white/60">
            {description}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsExiting(true)}
          className="shrink-0 rounded-lg p-1 text-white/40 transition hover:bg-white/[0.07] hover:text-white/80 focus-visible:ring-2 focus-visible:ring-emerald-300/70 focus-visible:outline-none"
          aria-label="Close notification"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
