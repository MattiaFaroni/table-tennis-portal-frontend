import { useEffect, useMemo, useState } from "react";
import {
  BrushCleaning,
  CheckCircle2,
  ChevronDown,
  ListPlus,
  Save,
  UserRound,
  Users,
  X,
} from "lucide-react";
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
  const [showSuccessToast, setShowSuccessToast] = useState(false);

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
      setShowSuccessToast(true);
    } catch {
      setCreationProgress(null);
    }
  };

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
                Match{multiplier > 1 ? "es" : ""} created successfully
              </p>

              <p className="mt-1 text-xs text-white/60">
                {multiplier > 1
                  ? `${multiplier} match${multiplier > 1 ? "es" : ""} have been added correctly.`
                  : "The match has been added correctly."}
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

      <section
        data-create-match-panel
        data-open={open}
        className="group relative mb-3 rounded-2xl border border-white/10 bg-[#101112] shadow-[0_12px_36px_rgba(0,0,0,0.2)]"
      >
        <div className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[radial-gradient(ellipse_at_top_right,rgba(52,211,153,0.12),transparent_48%)]" />

        <div className="relative flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-300/15 bg-emerald-300/10 text-emerald-200 shadow-inner shadow-emerald-200/5">
              <ListPlus
                className="h-[18px] w-[18px] translate-x-px"
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0">
              <p className="text-[9px] font-semibold tracking-wide text-emerald-200/75 uppercase">
                Admin tools
              </p>
              <h2 className="mt-0.5 truncate text-sm font-semibold tracking-tight text-white/90">
                Match creation
              </h2>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
            {open && (
              <button
                type="submit"
                form="create-match-form"
                disabled={
                  createMatch.isPending ||
                  missingRequiredPlayers ||
                  hasDuplicates ||
                  invalidScore ||
                  multiplier < 1
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-300 px-3 py-1.5 text-xs font-semibold tracking-wide text-[#07120d] shadow-[0_6px_20px_rgba(52,211,153,0.12)] transition-colors hover:bg-emerald-200 focus-visible:ring-2 focus-visible:ring-emerald-300/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#101112] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
              >
                {createMatch.isPending ? (
                  <>
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-r-transparent" />
                    Creating…
                  </>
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
              onClick={() => setOpen((value) => !value)}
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
          <form
            id="create-match-form"
            onSubmit={onSubmit}
            className="relative space-y-3 border-t border-white/[0.08] bg-black/15 p-3.5 sm:p-4"
          >
            <div className="grid items-end gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-white/70">
                  Match type
                </label>
                <div
                  role="group"
                  aria-label="Match type"
                  className="relative inline-grid w-fit grid-cols-2 items-center gap-1 rounded-xl border border-white/10 bg-white/5 p-1"
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-lg border transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      type === "SINGLE"
                        ? "translate-x-0 border-amber-400/40 bg-[linear-gradient(145deg,rgba(251,191,36,0.18),#0f0f0f_85%)] shadow-[0_0_14px_rgba(251,191,36,0.18)]"
                        : "translate-x-full border-sky-400/40 bg-[linear-gradient(145deg,rgba(56,189,248,0.18),#0f0f0f_85%)] shadow-[0_0_14px_rgba(56,189,248,0.18)]"
                    }`}
                  />
                  <button
                    type="button"
                    aria-pressed={type === "SINGLE"}
                    onClick={() => handleTypeChange("SINGLE")}
                    className={`relative z-10 inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-300 ease-in-out ${
                      type === "SINGLE"
                        ? "text-amber-400"
                        : "text-white/60 hover:text-white"
                    }`}
                  >
                    <UserRound aria-hidden="true" className="size-3.5" />
                    Single
                  </button>
                  <button
                    type="button"
                    aria-pressed={type === "DOUBLE"}
                    onClick={() => handleTypeChange("DOUBLE")}
                    className={`relative z-10 inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-300 ease-in-out ${
                      type === "DOUBLE"
                        ? "text-sky-300"
                        : "text-white/60 hover:text-white"
                    }`}
                  >
                    <Users aria-hidden="true" className="size-3.5" />
                    Double
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-white/70">
                  Multiplier
                </label>

                <div className="flex gap-2">
                  <input
                    type="number"
                    min={1}
                    value={multiplier}
                    onFocus={(event) => event.currentTarget.select()}
                    onChange={(event) =>
                      setMultiplier(Math.max(1, Number(event.target.value)))
                    }
                    className="h-[38px] w-20 rounded-lg border border-white/10 bg-white/[0.04] px-3 text-xs text-white transition hover:border-white/15 hover:bg-white/[0.06] focus:border-emerald-300/50 focus:bg-white/[0.06] focus:ring-2 focus:ring-emerald-300/10 focus:outline-none"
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
                    className="inline-flex h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 text-xs font-medium text-white/70 transition hover:border-emerald-300/30 hover:bg-emerald-300/[0.08] hover:text-emerald-100 focus-visible:ring-2 focus-visible:ring-emerald-300/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <BrushCleaning className="size-3.5" aria-hidden="true" />
                    Clear
                  </button>
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-white/[0.025] p-3.5 sm:p-4">
                <p className="mb-3 text-xs font-semibold text-emerald-100/85">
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
                    <label className="mb-1.5 block text-xs font-medium text-white/70">
                      Team A score
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={teamAScore}
                      onChange={(event) => setTeamAScore(event.target.value)}
                      className="h-9 w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 text-xs text-white transition hover:border-white/15 hover:bg-white/[0.06] focus:border-emerald-300/50 focus:bg-white/[0.06] focus:ring-2 focus:ring-emerald-300/10 focus:outline-none"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.025] p-3.5 sm:p-4">
                <p className="mb-3 text-xs font-semibold text-emerald-100/85">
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
                    <label className="mb-1.5 block text-xs font-medium text-white/70">
                      Team B score
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={teamBScore}
                      onChange={(event) => setTeamBScore(event.target.value)}
                      className="h-9 w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 text-xs text-white transition hover:border-white/15 hover:bg-white/[0.06] focus:border-emerald-300/50 focus:bg-white/[0.06] focus:ring-2 focus:ring-emerald-300/10 focus:outline-none"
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
        )}
      </section>
    </>
  );
}
