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
      className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4 sm:top-6"
      aria-live="polite"
      aria-atomic="true"
    >
      <div
        role="status"
        className={`dashboard-panel success-toast pointer-events-auto ${isExiting ? "success-toast-exit" : "success-toast-enter"} relative flex w-full max-w-sm items-start gap-3 overflow-hidden p-4 text-white`}
      >
        <div className="absolute inset-y-0 left-0 w-1 bg-[var(--app-accent)]" />
        <div className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl border border-[var(--app-border)] bg-[var(--app-active)] text-[var(--app-accent)]">
          <CheckCircle2 className="size-5" aria-hidden="true" />
        </div>

        <div className="min-w-0 flex-1 pt-0.5">
          <p className="text-xs font-semibold tracking-wide text-[var(--app-accent)] uppercase">
            Completed successfully
          </p>
          <p className="mt-1 text-sm font-semibold text-white/90">{title}</p>
          <p className="mt-1 text-xs leading-relaxed text-white/60">
            {description}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsExiting(true)}
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-white/55 transition hover:bg-white/[0.07] hover:text-white focus-visible:ring-2 focus-visible:ring-[var(--app-accent)]/70 focus-visible:outline-none"
          aria-label="Close notification"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
