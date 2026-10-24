import { useEffect, useState, type FormEvent } from "react";

import { CheckCircle2, X } from "lucide-react";

import { useEloConfig } from "../hooks/useEloConfig";
import { useUpdateEloConfig } from "../hooks/useUpdateEloConfig";

export function EloConfigPanel() {
  const [singleKFactor, setSingleKFactor] = useState("");

  const [doubleKFactor, setDoubleKFactor] = useState("");

  const [showSuccessToast, setShowSuccessToast] = useState(false);

  const eloConfigQuery = useEloConfig();

  const updateEloConfigMutation = useUpdateEloConfig();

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

  if (eloConfigQuery.isLoading) {
    return <p className="text-xs text-white/60">Loading ELO configuration…</p>;
  }

  if (eloConfigQuery.isError) {
    return (
      <div className="rounded-[1.5rem] border border-red-500/20 bg-red-500/10 p-5 text-xs text-red-300">
        Unable to load ELO configuration.
      </div>
    );
  }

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

      <div className="rounded-[1.5rem] border border-white/10 bg-[#0f0f0f] p-5 shadow-[0_0_0_1px_rgba(255,255,255,0.03)]">
        <div className="mb-4">
          <p className="text-xs tracking-[0.18em] text-white/40 uppercase">
            Admin
          </p>

          <h1 className="mt-1 text-xs font-semibold text-white/90">
            ELO configuration
          </h1>

          <p className="mt-1 text-xs text-white/50">
            Configure the rating factors used for single and double matches.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-3 md:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="single-k-factor"
                className="block text-xs text-white/50"
              >
                Single K Factor
              </label>

              <input
                id="single-k-factor"
                type="number"
                min={1}
                max={100}
                value={singleKFactor}
                onChange={(event) => setSingleKFactor(event.target.value)}
                className="w-full rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white transition outline-none hover:bg-white/[0.07] focus:border-white/20"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="double-k-factor"
                className="block text-xs text-white/50"
              >
                Double K Factor
              </label>

              <input
                id="double-k-factor"
                type="number"
                min={1}
                max={100}
                value={doubleKFactor}
                onChange={(event) => setDoubleKFactor(event.target.value)}
                className="w-full rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white transition outline-none hover:bg-white/[0.07] focus:border-white/20"
                required
              />
            </div>
          </div>

          {updateEloConfigMutation.isError && (
            <div className="rounded-[1rem] border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
              {updateEloConfigMutation.error instanceof Error
                ? updateEloConfigMutation.error.message
                : "Unable to update ELO configuration"}
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={updateEloConfigMutation.isPending}
              className="rounded-full border border-white/10 bg-white px-4 py-1.5 text-xs font-medium text-black transition hover:bg-white/90 disabled:opacity-50"
            >
              {updateEloConfigMutation.isPending
                ? "Saving..."
                : "Save configuration"}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
