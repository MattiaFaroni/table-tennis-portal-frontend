import { useState, type FormEvent } from "react";

import { Settings2 } from "lucide-react";
import { SuccessToast } from "@/components/common/SuccessToast";

import {
  AdminPanel,
  AdminPanelSaveButton,
  adminPanelInputClassName,
  adminPanelLabelClassName,
} from "./AdminPanel";
import { useEloConfig } from "../hooks/useEloConfig";
import { useUpdateEloConfig } from "../hooks/useUpdateEloConfig";

export function EloConfigPanel() {
  const [open, setOpen] = useState(false);
  const [singleKFactorOverride, setSingleKFactorOverride] = useState<
    string | null
  >(null);
  const [doubleKFactorOverride, setDoubleKFactorOverride] = useState<
    string | null
  >(null);

  const [successToast, setSuccessToast] = useState<{
    title: string;
    description: string;
  } | null>(null);

  const eloConfigQuery = useEloConfig();

  const updateEloConfigMutation = useUpdateEloConfig();
  const singleKFactor =
    singleKFactorOverride ??
    (eloConfigQuery.data?.singleKFactor != null
      ? String(eloConfigQuery.data.singleKFactor)
      : "");
  const doubleKFactor =
    doubleKFactorOverride ??
    (eloConfigQuery.data?.doubleKFactor != null
      ? String(eloConfigQuery.data.doubleKFactor)
      : "");

  const handleToggle = () => {
    if (!open) {
      updateEloConfigMutation.reset();
      setSingleKFactorOverride(null);
      setDoubleKFactorOverride(null);
    }

    setOpen((value) => !value);
  };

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
          setSingleKFactorOverride(String(parsedSingleKFactor));
          setDoubleKFactorOverride(String(parsedDoubleKFactor));
          setSuccessToast({
            title: "ELO settings updated",
            description: `Single K-factor: ${parsedSingleKFactor} · Double K-factor: ${parsedDoubleKFactor}`,
          });
        },
      }
    );
  };

  return (
    <>
      {successToast && (
        <SuccessToast {...successToast} onClose={() => setSuccessToast(null)} />
      )}

      <AdminPanel
        icon={Settings2}
        title="ELO configuration"
        open={open}
        onToggle={handleToggle}
        headerActions={
          open && !eloConfigQuery.isLoading && !eloConfigQuery.isError ? (
            <AdminPanelSaveButton
              formId="elo-config-form"
              isPending={updateEloConfigMutation.isPending}
              pendingLabel="Saving…"
            />
          ) : null
        }
      >
        {eloConfigQuery.isLoading ? (
          <p className="text-xs text-white/60">Loading ELO configuration…</p>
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
                  className={adminPanelLabelClassName}
                >
                  Single K Factor <span className="text-violet-300">*</span>
                </label>

                <input
                  id="single-k-factor"
                  type="number"
                  min={1}
                  max={100}
                  value={singleKFactor}
                  onChange={(event) =>
                    setSingleKFactorOverride(event.target.value)
                  }
                  className={`${adminPanelInputClassName} pr-4 pl-3.5`}
                  required
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="double-k-factor"
                  className={adminPanelLabelClassName}
                >
                  Double K Factor <span className="text-violet-300">*</span>
                </label>

                <input
                  id="double-k-factor"
                  type="number"
                  min={1}
                  max={100}
                  value={doubleKFactor}
                  onChange={(event) =>
                    setDoubleKFactorOverride(event.target.value)
                  }
                  className={`${adminPanelInputClassName} pr-4 pl-3.5`}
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
      </AdminPanel>
    </>
  );
}
