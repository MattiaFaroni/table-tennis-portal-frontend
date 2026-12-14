import type { ReactNode } from "react";
import { ChevronDown, Save, X, type LucideIcon } from "lucide-react";

interface AdminPanelProps {
  icon: LucideIcon;
  title: string;
  open: boolean;
  onToggle: () => void;
  dataCreateMatchPanel?: boolean;
  headerActions?: ReactNode;
  children: ReactNode;
}

interface AdminPanelSaveButtonProps {
  formId: string;
  isPending: boolean;
  pendingLabel: string;
  isDisabled?: boolean;
  showSpinner?: boolean;
}

export const adminPanelLabelClassName =
  "block text-xs font-medium text-white/70";

export const adminPanelInputClassName =
  "form-field w-full border border-[var(--app-border)] bg-white/[0.04] text-xs text-white transition placeholder:text-white/25 hover:border-violet-300/40 hover:bg-white/[0.06] focus:border-violet-300/70 focus:bg-white/[0.06] focus:ring-2 focus:ring-violet-300/10 focus:outline-none";

export function AdminPanel({
  icon: Icon,
  title,
  open,
  onToggle,
  dataCreateMatchPanel = false,
  headerActions,
  children,
}: AdminPanelProps) {
  return (
    <section
      data-create-match-panel={dataCreateMatchPanel ? "" : undefined}
      data-open={dataCreateMatchPanel ? String(open) : undefined}
      className="group dashboard-panel relative mb-3 overflow-hidden border-t-2 border-t-violet-300"
    >
      <div className="relative flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-300/25 bg-violet-300/10 text-violet-300">
            <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
          </div>

          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wide text-violet-300/75 uppercase">
              Admin tools
            </p>
            <h2 className="text-section-title mt-0.5 truncate font-semibold tracking-tight text-white/90">
              {title}
            </h2>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
          {headerActions}
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={open}
            className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold tracking-wide transition-colors focus-visible:ring-2 focus-visible:ring-violet-300/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--app-surface)] focus-visible:outline-none ${
              open
                ? "border border-white/15 bg-white/[0.05] text-white/75 hover:border-violet-300/30 hover:bg-violet-300/[0.08] hover:text-white"
                : "bg-violet-300 text-[#120e18] hover:bg-violet-200"
            }`}
          >
            {open ? (
              <>
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Close
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                Open
              </>
            )}
          </button>
        </div>
      </div>

      {open && (
        <div className="relative border-t border-white/[0.08] bg-black/15 p-3.5 sm:p-4">
          {children}
        </div>
      )}
    </section>
  );
}

export function AdminPanelSaveButton({
  formId,
  isPending,
  pendingLabel,
  isDisabled = false,
  showSpinner = false,
}: AdminPanelSaveButtonProps) {
  return (
    <button
      type="submit"
      form={formId}
      disabled={isPending || isDisabled}
      className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-300 px-3 py-1.5 text-xs font-semibold tracking-wide text-[#120e18] transition-colors hover:bg-violet-200 focus-visible:ring-2 focus-visible:ring-violet-300/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--app-surface)] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
    >
      {isPending ? (
        <>
          {showSpinner && (
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:animate-none" />
          )}
          {pendingLabel}
        </>
      ) : (
        <>
          <Save className="h-3.5 w-3.5" aria-hidden="true" />
          Save
        </>
      )}
    </button>
  );
}
