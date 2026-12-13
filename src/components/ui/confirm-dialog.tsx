import { useEffect, useId, type ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

export interface ConfirmDialogProps {
  isOpen: boolean;
  title: ReactNode;
  description: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  loadingLabel?: string;
  isLoading?: boolean;
  variant?: "destructive" | "primary" | "default";
  icon?: ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  isOpen,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  loadingLabel,
  isLoading = false,
  variant = "destructive",
  icon,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    if (!isOpen || isLoading) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onCancel();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isLoading, onCancel]);

  if (!isOpen) {
    return null;
  }

  const defaultIcon = (
    <div
      className={cn(
        "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border",
        variant === "destructive"
          ? "border-red-400/20 bg-red-400/10 text-red-300"
          : "border-[var(--app-border)] bg-[var(--app-active)] text-[var(--app-accent)]"
      )}
    >
      <AlertTriangle className="h-5 w-5" />
    </div>
  );

  const confirmButtonClass =
    variant === "destructive"
      ? "bg-red-500/90 text-white hover:bg-red-500"
      : "bg-white text-black hover:bg-white/90";

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex min-h-dvh items-center justify-center bg-black/80 px-4 py-6 backdrop-blur-sm"
      onMouseDown={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="dashboard-panel w-full max-w-md p-4 sm:p-5"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-start gap-3">
          {icon !== undefined ? icon : defaultIcon}

          <div className="min-w-0">
            <h2
              id={titleId}
              className="text-section-title font-semibold tracking-tight text-white/90"
            >
              {title}
            </h2>
            <div
              id={descriptionId}
              className="mt-1 text-xs leading-relaxed text-white/60"
            >
              {description}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            disabled={isLoading}
            onClick={onCancel}
            className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold tracking-wide text-white/75 transition-colors hover:bg-white/[0.08] hover:text-white focus-visible:ring-2 focus-visible:ring-[var(--app-accent)]/70 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
          >
            {cancelLabel}
          </button>

          <button
            type="button"
            disabled={isLoading}
            onClick={onConfirm}
            className={cn(
              "inline-flex items-center justify-center rounded-xl px-3 py-1.5 text-xs font-semibold tracking-wide transition-colors focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
              confirmButtonClass
            )}
          >
            {isLoading ? (loadingLabel ?? `${confirmLabel}...`) : confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
