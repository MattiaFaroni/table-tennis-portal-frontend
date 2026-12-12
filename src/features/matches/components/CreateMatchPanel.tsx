import { useMemo, useState } from "react";
import { BrushCleaning, ListPlus, UserRound, Users } from "lucide-react";
import { SuccessToast } from "@/components/common/SuccessToast";
import {
  AdminPanel,
  AdminPanelSaveButton,
  adminPanelInputClassName,
  adminPanelLabelClassName,
} from "@/features/admin/components/AdminPanel";
import { cn } from "@/lib/utils";
import { useCreateMatch } from "../hooks/useCreateMatch";
import { UserSearchSelect } from "./UserSearchSelect";

type UserOption = {
  id: number;
  username: string;
};

function getCurrentDateTimeLocal() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const seconds = String(now.getSeconds()).padStart(2, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
}

export function CreateMatchPanel() {
  const createMatch = useCreateMatch();

  const [open, setOpen] = useState(false);
  const [successToast, setSuccessToast] = useState<{
    title: string;
    description: string;
  } | null>(null);

  const [type, setType] = useState<"SINGLE" | "DOUBLE">("SINGLE");
  const [playedAt, setPlayedAt] = useState(getCurrentDateTimeLocal());

  const [teamAScore, setTeamAScore] = useState<string>("");
  const [teamBScore, setTeamBScore] = useState<string>("");

  const [teamA1, setTeamA1] = useState<UserOption | undefined>();
  const [teamA2, setTeamA2] = useState<UserOption | undefined>();
  const [teamB1, setTeamB1] = useState<UserOption | undefined>();
  const [teamB2, setTeamB2] = useState<UserOption | undefined>();
  const [formResetKey, setFormResetKey] = useState(0);

  const [multiplier, setMultiplier] = useState(1);
  const [creationProgress, setCreationProgress] = useState<{
    done: number;
    total: number;
  } | null>(null);

  const isDouble = type === "DOUBLE";

  const handleTypeChange = (nextType: "SINGLE" | "DOUBLE") => {
    setType(nextType);

    if (nextType === "SINGLE") {
      setTeamA2(undefined);
      setTeamB2(undefined);
    }
  };

  const winner = useMemo<"TEAM_A" | "TEAM_B" | undefined>(() => {
    if (teamAScore === "" || teamBScore === "") {
      return undefined;
    }

    const a = Number(teamAScore);
    const b = Number(teamBScore);

    return a >= b ? "TEAM_A" : "TEAM_B";
  }, [teamAScore, teamBScore]);

  const selectedIds = [teamA1?.id, teamA2?.id, teamB1?.id, teamB2?.id].filter(
    Boolean
  );

  const hasDuplicates = new Set(selectedIds).size !== selectedIds.length;

  const missingRequiredPlayers =
    !teamA1 || !teamB1 || (isDouble && (!teamA2 || !teamB2));

  const invalidScore =
    teamAScore === "" ||
    teamBScore === "" ||
    Number(teamAScore) === Number(teamBScore);

  const resetForm = (preserveType = false) => {
    setFormResetKey((currentKey) => currentKey + 1);
    if (!preserveType) {
      setType("SINGLE");
    }
    setPlayedAt(getCurrentDateTimeLocal());
    setTeamAScore("");
    setTeamBScore("");
    setTeamA1(undefined);
    setTeamA2(undefined);
    setTeamB1(undefined);
    setTeamB2(undefined);
    setMultiplier(1);
    setCreationProgress(null);
  };

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (
      missingRequiredPlayers ||
      hasDuplicates ||
      invalidScore ||
      multiplier < 1 ||
      !winner
    ) {
      return;
    }

    const participants = [
      teamA1 && {
        userId: teamA1.id,
        teamSide: "TEAM_A" as const,
        teamPosition: 1,
      },
      isDouble &&
        teamA2 && {
          userId: teamA2.id,
          teamSide: "TEAM_A" as const,
          teamPosition: 2,
        },
      teamB1 && {
        userId: teamB1.id,
        teamSide: "TEAM_B" as const,
        teamPosition: 1,
      },
      isDouble &&
        teamB2 && {
          userId: teamB2.id,
          teamSide: "TEAM_B" as const,
          teamPosition: 2,
        },
    ].filter(Boolean) as {
      userId: number;
      teamSide: "TEAM_A" | "TEAM_B";
      teamPosition: number;
    }[];

    const payload = {
      type,
      status: "COMPLETED" as const,
      winner,
      playedAt: new Date(playedAt).toISOString(),
      notes: undefined,
      teamAScore: Number(teamAScore),
      teamBScore: Number(teamBScore),
      participants,
    };

    try {
      setCreationProgress({ done: 0, total: multiplier });

      for (let index = 0; index < multiplier; index += 1) {
        await createMatch.mutateAsync(payload);

        setCreationProgress({
          done: index + 1,
          total: multiplier,
        });
      }

      resetForm(true);
      setSuccessToast({
        title: `Match${multiplier > 1 ? "es" : ""} created`,
        description:
          multiplier > 1
            ? `${multiplier} matches have been added to the rankings.`
            : "The match has been added to the rankings.",
      });
    } catch {
      setCreationProgress(null);
    }
  };

  return (
    <>
      {successToast && (
        <SuccessToast {...successToast} onClose={() => setSuccessToast(null)} />
      )}

      <AdminPanel
        icon={ListPlus}
        title="Match creation"
        open={open}
        onToggle={() => setOpen((value) => !value)}
        dataCreateMatchPanel
        headerActions={
          open && (
            <AdminPanelSaveButton
              formId="create-match-form"
              isPending={createMatch.isPending}
              isDisabled={
                missingRequiredPlayers ||
                hasDuplicates ||
                invalidScore ||
                multiplier < 1
              }
              pendingLabel="Creating…"
              showSpinner
            />
          )
        }
      >
        <form id="create-match-form" onSubmit={onSubmit} className="space-y-3">
          <div className="grid items-end gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
            <div className="space-y-1.5">
              <label className={adminPanelLabelClassName}>Match type</label>
              <div
                role="group"
                aria-label="Match type"
                className="relative inline-grid w-fit grid-cols-2 items-center gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1"
              >
                <button
                  type="button"
                  aria-pressed={type === "SINGLE"}
                  onClick={() => handleTypeChange("SINGLE")}
                  className={cn(
                    "inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none",
                    type === "SINGLE"
                      ? "border-amber-400/40 bg-amber-400/10 text-amber-400 focus-visible:ring-amber-400/70"
                      : "border-transparent text-white/60 hover:bg-white/[0.05] hover:text-white focus-visible:ring-violet-300/70"
                  )}
                >
                  <UserRound aria-hidden="true" className="size-3.5" />
                  Single
                </button>
                <button
                  type="button"
                  aria-pressed={type === "DOUBLE"}
                  onClick={() => handleTypeChange("DOUBLE")}
                  className={cn(
                    "inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none",
                    type === "DOUBLE"
                      ? "border-sky-400/40 bg-sky-400/10 text-sky-400 focus-visible:ring-sky-400/70"
                      : "border-transparent text-white/60 hover:bg-white/[0.05] hover:text-white focus-visible:ring-violet-300/70"
                  )}
                >
                  <Users aria-hidden="true" className="size-3.5" />
                  Double
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className={adminPanelLabelClassName}>Multiplier</label>

              <div className="flex gap-2">
                <input
                  type="number"
                  min={1}
                  value={multiplier}
                  onFocus={(event) => event.currentTarget.select()}
                  onChange={(event) =>
                    setMultiplier(Math.max(1, Number(event.target.value)))
                  }
                  className={`${adminPanelInputClassName} px-3`}
                />
                <button
                  type="button"
                  onClick={() => {
                    resetForm(true);
                    createMatch.reset();
                  }}
                  disabled={createMatch.isPending}
                  aria-label="Clear all match fields"
                  title="Clear all fields"
                  className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[var(--app-border)] bg-white/[0.04] px-3 text-xs font-medium text-white/70 transition hover:border-violet-300/40 hover:bg-violet-300/10 hover:text-violet-100 focus-visible:ring-2 focus-visible:ring-violet-300/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <BrushCleaning className="size-3.5" aria-hidden="true" />
                  Clear
                </button>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-white/[0.025] p-3.5 sm:p-4">
              <p className="mb-3 text-xs font-semibold tracking-wide text-violet-200">
                Team A
              </p>

              <div className="space-y-3">
                <UserSearchSelect
                  key={`team-a-player-1-${formResetKey}`}
                  label="Player 1"
                  value={teamA1}
                  onChange={setTeamA1}
                />

                {isDouble && (
                  <UserSearchSelect
                    key={`team-a-player-2-${formResetKey}`}
                    label="Player 2"
                    value={teamA2}
                    onChange={setTeamA2}
                  />
                )}

                <div className="border-t border-white/[0.08] pt-3">
                  <label className={`mb-1.5 ${adminPanelLabelClassName}`}>
                    Team A score
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={teamAScore}
                    onChange={(event) => setTeamAScore(event.target.value)}
                    className={`${adminPanelInputClassName} px-3`}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/[0.025] p-3.5 sm:p-4">
              <p className="mb-3 text-xs font-semibold tracking-wide text-violet-200">
                Team B
              </p>

              <div className="space-y-3">
                <UserSearchSelect
                  key={`team-b-player-1-${formResetKey}`}
                  label="Player 1"
                  value={teamB1}
                  onChange={setTeamB1}
                />

                {isDouble && (
                  <UserSearchSelect
                    key={`team-b-player-2-${formResetKey}`}
                    label="Player 2"
                    value={teamB2}
                    onChange={setTeamB2}
                  />
                )}

                <div className="border-t border-white/[0.08] pt-3">
                  <label className={`mb-1.5 ${adminPanelLabelClassName}`}>
                    Team B score
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={teamBScore}
                    onChange={(event) => setTeamBScore(event.target.value)}
                    className={`${adminPanelInputClassName} px-3`}
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          {invalidScore && teamAScore !== "" && teamBScore !== "" && (
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
              Scores cannot be equal. A winner must be determinable.
            </div>
          )}

          {hasDuplicates && (
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
              The same user cannot appear multiple times in the same match.
            </div>
          )}

          {createMatch.isError && (
            <div
              role="alert"
              className="rounded-lg border border-red-400/20 bg-red-400/[0.08] px-3 py-2 text-xs text-red-200"
            >
              {createMatch.error instanceof Error
                ? createMatch.error.message
                : "Unable to create match"}
            </div>
          )}

          {creationProgress && (
            <div className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-white/60">
              Creating match {creationProgress.done + 1} of{" "}
              {creationProgress.total}…
            </div>
          )}
        </form>
      </AdminPanel>
    </>
  );
}
