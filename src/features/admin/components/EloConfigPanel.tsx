import { useEffect, useState, type FormEvent } from "react";

import { CheckCircle2, ChevronDown, Save, Settings2, X } from "lucide-react";

import { useEloConfig } from "../hooks/useEloConfig";
import { useUpdateEloConfig } from "../hooks/useUpdateEloConfig";

export function EloConfigPanel() {
  const [open, setOpen] = useState(false);
  const [singleKFactor, setSingleKFactor] = useState("");

  const [doubleKFactor, setDoubleKFactor] = useState("");

  const [showSuccessToast, setShowSuccessToast] = useState(false);

  const eloConfigQuery = useEloConfig();

  const updateEloConfigMutation = useUpdateEloConfig();

  const handleToggle = () => {
    if (!open) {
      updateEloConfigMutation.reset();
    }

    setOpen((value) => !value);
  };

  useEffect(() => {
    const config = eloConfigQuery.data;

    if (!config) {
      return;
    }

    setSingleKFactor(String(config.singleKFactor));

    setDoubleKFactor(String(config.doubleKFactor));
  }, [eloConfigQuery.data]);

  useEffect(() => {
    if (!showSuccessToast) {
      return;
    }

    const timeout = window.setTimeout(() => {
      setShowSuccessToast(false);
    }, 3000);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [showSuccessToast]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const parsedSingleKFactor = Number(singleKFactor);

    const parsedDoubleKFactor = Number(doubleKFactor);

    if (
      !Number.isInteger(parsedSingleKFactor) ||
      !Number.isInteger(parsedDoubleKFactor) ||
      parsedSingleKFactor < 1 ||
      parsedSingleKFactor > 100 ||
      parsedDoubleKFactor < 1 ||
      parsedDoubleKFactor > 100
    ) {
      return;
    }

    updateEloConfigMutation.mutate(
      {
        singleKFactor: parsedSingleKFactor,
        doubleKFactor: parsedDoubleKFactor,
      },
      {
        onSuccess: () => {
          setShowSuccessToast(true);
        },
      }
    );
  };

  return (
    <>
      {showSuccessToast && (
        <div
          className="fixed top-4 right-4 z-50 sm:top-6 sm:right-6"
          aria-live="polite"
          aria-atomic="true"
        >
          <div
            role="status"
            className="flex w-[22rem] items-start gap-3 rounded-2xl border border-emerald-500/20 bg-[#111111] px-4 py-3 text-white shadow-[0_10px_30px_rgba(0,0,0,0.35)]"
          >
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-white">
                ELO configuration updated
              </p>

              <p className="mt-1 text-xs text-white/60">
                The new rating factors have been saved correctly.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowSuccessToast(false)}
              className="shrink-0 text-white/40 transition hover:text-white/75"
              aria-label="Close notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <section className="group relative mb-3 overflow-hidden rounded-2xl border border-white/10 bg-[#101112] shadow-[0_12px_36px_rgba(0,0,0,0.2)]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(52,211,153,0.12),transparent_48%)]" />

        <div className="relative">
          <div className="flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-300/15 bg-emerald-300/10 text-emerald-200 shadow-inner shadow-emerald-200/5">
                <Settings2 className="h-[18px] w-[18px]" aria-hidden="true" />
              </div>

              <div className="min-w-0">
                <p className="text-[9px] font-semibold tracking-wide text-emerald-200/75 uppercase">
                  Admin tools
                </p>
                <h2 className="mt-0.5 truncate text-sm font-semibold tracking-tight text-white/90">
                  ELO configuration
                </h2>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
              {open && !eloConfigQuery.isLoading && !eloConfigQuery.isError && (
                <button
                  type="submit"
                  form="elo-config-form"
                  disabled={updateEloConfigMutation.isPending}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-300 px-3 py-1.5 text-xs font-semibold tracking-wide text-[#07120d] shadow-[0_6px_20px_rgba(52,211,153,0.12)] transition-colors hover:bg-emerald-200 focus-visible:ring-2 focus-visible:ring-emerald-300/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#101112] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {updateEloConfigMutation.isPending ? (
                    "Saving…"
                  ) : (
                    <>
                      <Save className="h-3.5 w-3.5" aria-hidden="true" />
                      Save
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={handleToggle}
                aria-expanded={open}
                className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold tracking-wide transition-colors focus-visible:ring-2 focus-visible:ring-emerald-300/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#101112] focus-visible:outline-none ${
                  open
                    ? "border border-white/15 bg-white/[0.05] text-white/75 hover:border-emerald-200/30 hover:bg-white/[0.09] hover:text-white"
                    : "bg-emerald-300 text-[#07120d] shadow-[0_6px_20px_rgba(52,211,153,0.16)] hover:bg-emerald-200"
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
              {eloConfigQuery.isLoading ? (
                <p className="text-xs text-white/60">
                  Loading ELO configuration…
                </p>
              ) : eloConfigQuery.isError ? (
                <div
                  role="alert"
                  className="rounded-lg border border-red-400/20 bg-red-400/[0.08] px-3 py-2 text-xs text-red-200"
                >
                  Unable to load ELO configuration.
                </div>
              ) : (
                <form id="elo-config-form" onSubmit={handleSubmit}>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <label
                        htmlFor="single-k-factor"
                        className="block text-xs font-medium text-white/70"
                      >
                        Single K Factor{" "}
                        <span className="text-emerald-200">*</span>
                      </label>

                      <input
                        id="single-k-factor"
                        type="number"
                        min={1}
                        max={100}
                        value={singleKFactor}
                        onChange={(event) =>
                          setSingleKFactor(event.target.value)
                        }
                        className="h-9 w-full rounded-lg border border-white/10 bg-white/[0.04] pr-4 pl-3.5 text-xs text-white transition placeholder:text-white/25 hover:border-white/15 hover:bg-white/[0.06] focus:border-emerald-300/50 focus:bg-white/[0.06] focus:ring-2 focus:ring-emerald-300/10 focus:outline-none"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label
                        htmlFor="double-k-factor"
                        className="block text-xs font-medium text-white/70"
                      >
                        Double K Factor{" "}
                        <span className="text-emerald-200">*</span>
                      </label>

                      <input
                        id="double-k-factor"
                        type="number"
                        min={1}
                        max={100}
                        value={doubleKFactor}
                        onChange={(event) =>
                          setDoubleKFactor(event.target.value)
                        }
                        className="h-9 w-full rounded-lg border border-white/10 bg-white/[0.04] pr-4 pl-3.5 text-xs text-white transition placeholder:text-white/25 hover:border-white/15 hover:bg-white/[0.06] focus:border-emerald-300/50 focus:bg-white/[0.06] focus:ring-2 focus:ring-emerald-300/10 focus:outline-none"
                        required
                      />
                    </div>
                  </div>

                  {updateEloConfigMutation.isError && (
                    <div
                      role="alert"
                      className="mt-3 rounded-lg border border-red-400/20 bg-red-400/[0.08] px-3 py-2 text-xs text-red-200"
                    >
                      {updateEloConfigMutation.error instanceof Error
                        ? updateEloConfigMutation.error.message
                        : "Unable to update ELO configuration"}
                    </div>
                  )}
                </form>
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
