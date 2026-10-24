import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, X } from "lucide-react";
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

  const [multiplier, setMultiplier] = useState(1);
  const [creationProgress, setCreationProgress] = useState<{
    done: number;
    total: number;
  } | null>(null);

  const isDouble = type === "DOUBLE";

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

  const resetForm = () => {
    setType("SINGLE");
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

      resetForm();
      setOpen(false);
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

      <div className="mb-4 rounded-[1.5rem] border border-white/10 bg-[#0f0f0f] p-5 shadow-[0_0_0_1px_rgba(255,255,255,0.03)]">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs tracking-[0.18em] text-white/40 uppercase">
              Admin
            </p>

            <h2 className="mt-1 text-xs font-semibold text-white/90">
              Match creation
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="rounded-full border border-white/10 px-4 py-1.5 text-xs text-white/80 transition hover:bg-white/5"
          >
            {open ? "Close" : "New match"}
          </button>
        </div>

        {open && (
          <form onSubmit={onSubmit} className="mt-4 space-y-4">
            <div className="grid gap-3 md:grid-cols-2">
              <div className="space-y-1.5">
                <label className="block text-xs text-white/50">Type</label>

                <select
                  value={type}
                  onChange={(event) =>
                    setType(event.target.value as "SINGLE" | "DOUBLE")
                  }
                  className="w-full rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white transition outline-none hover:bg-white/[0.07] focus:border-white/20 [&>option]:bg-[#111111] [&>option]:text-white"
                >
                  <option value="SINGLE">Single</option>

                  <option value="DOUBLE">Double</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs text-white/50">
                  Multiplier
                </label>

                <input
                  type="number"
                  min={1}
                  value={multiplier}
                  onChange={(event) =>
                    setMultiplier(Math.max(1, Number(event.target.value)))
                  }
                  className="w-full rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white transition outline-none hover:bg-white/[0.07] focus:border-white/20"
                />
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-[1rem] border border-white/10 bg-white/[0.02] p-3">
                <p className="mb-2 text-xs font-medium text-white/80">Team A</p>

                <div className="space-y-2.5">
                  <UserSearchSelect
                    label="Player 1"
                    value={teamA1}
                    onChange={setTeamA1}
                  />

                  {isDouble && (
                    <UserSearchSelect
                      label="Player 2"
                      value={teamA2}
                      onChange={setTeamA2}
                    />
                  )}
                </div>
              </div>

              <div className="rounded-[1rem] border border-white/10 bg-white/[0.02] p-3">
                <p className="mb-2 text-xs font-medium text-white/80">Team B</p>

                <div className="space-y-2.5">
                  <UserSearchSelect
                    label="Player 1"
                    value={teamB1}
                    onChange={setTeamB1}
                  />

                  {isDouble && (
                    <UserSearchSelect
                      label="Player 2"
                      value={teamB2}
                      onChange={setTeamB2}
                    />
                  )}
                </div>
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <div className="space-y-1.5">
                <label className="block text-xs text-white/50">
                  Team A score
                </label>

                <input
                  type="number"
                  min={0}
                  value={teamAScore}
                  onChange={(event) => setTeamAScore(event.target.value)}
                  className="w-full rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white transition outline-none hover:bg-white/[0.07] focus:border-white/20"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs text-white/50">
                  Team B score
                </label>

                <input
                  type="number"
                  min={0}
                  value={teamBScore}
                  onChange={(event) => setTeamBScore(event.target.value)}
                  className="w-full rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white transition outline-none hover:bg-white/[0.07] focus:border-white/20"
                  required
                />
              </div>
            </div>

            {invalidScore && teamAScore !== "" && teamBScore !== "" && (
              <div className="rounded-[1rem] border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
                Scores cannot be equal. A winner must be determinable.
              </div>
            )}

            {hasDuplicates && (
              <div className="rounded-[1rem] border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
                The same user cannot appear multiple times in the same match.
              </div>
            )}

            {createMatch.isError && (
              <div className="rounded-[1rem] border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
                {createMatch.error instanceof Error
                  ? createMatch.error.message
                  : "Unable to create match"}
              </div>
            )}

            {creationProgress && (
              <div className="rounded-[1rem] border border-white/10 bg-white/[0.02] px-4 py-3 text-xs text-white/60">
                Creating match {creationProgress.done + 1} of{" "}
                {creationProgress.total}…
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={
                  createMatch.isPending ||
                  missingRequiredPlayers ||
                  hasDuplicates ||
                  invalidScore ||
                  multiplier < 1
                }
                className="rounded-full border border-white/10 bg-white px-4 py-1.5 text-xs font-medium text-black transition hover:bg-white/90 disabled:opacity-50"
              >
                {createMatch.isPending
                  ? "Creating..."
                  : multiplier > 1
                    ? `Create ${multiplier} matches`
                    : "Create match"}
              </button>
            </div>
          </form>
        )}
      </div>
    </>
  );
}
