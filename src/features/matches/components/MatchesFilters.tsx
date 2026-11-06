import { useUsers } from "@/features/matches/hooks/useUsers";
import {
  CircleCheck,
  CircleX,
  ListFilter,
  UserRound,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface UserOption {
  id: number;
  username: string;
}

type ApiUser = {
  id?: number;
  username?: string;
  avatar?: string;
  singleElo?: number;
  doubleElo?: number;
};

function isUserOption(user: ApiUser): user is UserOption {
  return typeof user.id === "number" && typeof user.username === "string";
}

interface MatchesFiltersProps {
  type: "ALL" | "SINGLE" | "DOUBLE";
  result: "ALL" | "WON" | "LOST";

  opponentQuery: string;
  selectedOpponentName?: string;
  onChangeOpponentQuery: (value: string) => void;
  onSelectOpponent: (userId: number, username: string) => void;

  playerQuery: string;
  selectedPlayerId: number | null;
  currentUserId: number | null;
  selectedPlayerName?: string;

  onChangePlayer: (userId: number | null, username?: string) => void;

  onChangePlayerQuery: (value: string) => void;

  onChangeType: (value: "ALL" | "SINGLE" | "DOUBLE") => void;

  onChangeResult: (value: "ALL" | "WON" | "LOST") => void;
}

export function MatchesFilters({
  type,
  result,
  opponentQuery,
  selectedOpponentName,
  selectedPlayerId,
  selectedPlayerName,
  onChangePlayer,
  playerQuery,
  onChangePlayerQuery,
  onChangeType,
  onChangeResult,
  onChangeOpponentQuery,
  onSelectOpponent,
}: MatchesFiltersProps) {
  const playersQuery = useUsers(playerQuery);
  const opponentsQuery = useUsers(opponentQuery);

  const playerOptions: UserOption[] =
    playersQuery.data?.data?.content?.filter(isUserOption) ?? [];

  const opponentOptions: UserOption[] =
    opponentsQuery.data?.data?.content?.filter(isUserOption) ?? [];

  const hasSelectedPlayer = selectedPlayerId != null;

  const handlePlayerQueryChange = (value: string) => {
    onChangePlayerQuery(value);

    if (!value.trim()) {
      onChangePlayer(null);
    }
  };

  const handleSelectPlayer = (user: UserOption) => {
    onChangePlayer(user.id, user.username);

    onChangePlayerQuery(user.username);
  };

  const handleSelectOpponent = (user: UserOption) => {
    onSelectOpponent(user.id, user.username);

    onChangeOpponentQuery(user.username);
  };

  const handleClearOpponent = () => {
    onChangeOpponentQuery("");
  };

  return (
    <section className="mb-4 rounded-2xl border border-violet-400/25 bg-[radial-gradient(ellipse_at_12%_0%,rgba(167,139,250,0.12),transparent_46%),linear-gradient(135deg,#171717_0%,#0f0f0f_62%)] p-3 shadow-[0_0_0_1px_rgba(255,255,255,0.03),0_12px_32px_rgba(0,0,0,0.18)]">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="relative z-20 flex min-w-0 flex-col gap-1.5">
          <label
            htmlFor="matches-player"
            className="text-xs font-medium text-white/65"
          >
            Player
          </label>
          <div className="relative">
            <input
              id="matches-player"
              value={playerQuery}
              autoComplete="off"
              onChange={(event) => handlePlayerQueryChange(event.target.value)}
              placeholder="Search player"
              className={cn(
                "h-9 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 text-xs text-white transition outline-none placeholder:text-white/35 hover:border-white/15 hover:bg-white/[0.06] focus:border-violet-300/50 focus:bg-white/[0.06] focus:ring-2 focus:ring-violet-300/10",
                hasSelectedPlayer && "pr-14"
              )}
            />
            {hasSelectedPlayer && (
              <button
                type="button"
                onClick={() => {
                  onChangePlayerQuery("");
                  onChangePlayer(null);
                }}
                className="absolute inset-y-0 right-3 text-xs text-white/50 transition hover:text-white/80 focus-visible:ring-2 focus-visible:ring-violet-300/70 focus-visible:outline-none"
              >
                Clear
              </button>
            )}
            {playerQuery.trim().length > 1 &&
              playerQuery !== selectedPlayerName && (
                <div
                  aria-live="polite"
                  className="absolute top-full right-0 left-0 z-50 mt-1 max-h-40 overflow-y-auto rounded-lg border border-white/15 bg-[#101112] shadow-[0_12px_30px_rgba(0,0,0,0.8)] ring-1 ring-black"
                >
                  {playersQuery.isLoading ? (
                    <div className="px-3 py-2 text-xs text-white/70">
                      Loading…
                    </div>
                  ) : playersQuery.isError ? (
                    <div className="px-3 py-2 text-xs text-rose-300">
                      Unable to load users
                    </div>
                  ) : playerOptions.length === 0 ? (
                    <div className="px-3 py-2 text-xs text-white/70">
                      No users found
                    </div>
                  ) : (
                    playerOptions.map((user) => (
                      <button
                        key={user.id}
                        type="button"
                        onClick={() => handleSelectPlayer(user)}
                        className="block w-full border-t border-white/[0.08] px-3 py-2 text-left text-xs text-white/90 transition first:border-t-0 hover:bg-violet-300/10"
                      >
                        {user.username}
                      </button>
                    ))
                  )}
                </div>
              )}
          </div>
        </div>

        <div className="relative z-20 flex min-w-0 flex-col gap-1.5">
          <label
            htmlFor="matches-opponent"
            className="text-xs font-medium text-white/65"
          >
            Opponent
          </label>
          <div className="relative">
            <input
              id="matches-opponent"
              value={opponentQuery}
              disabled={!hasSelectedPlayer}
              autoComplete="off"
              onChange={(event) => onChangeOpponentQuery(event.target.value)}
              placeholder={
                hasSelectedPlayer ? "Search opponent" : "Select a player first"
              }
              className={cn(
                "h-9 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 text-xs text-white transition outline-none placeholder:text-white/35 hover:border-white/15 hover:bg-white/[0.06] focus:border-violet-300/50 focus:bg-white/[0.06] focus:ring-2 focus:ring-violet-300/10",
                !hasSelectedPlayer && "cursor-not-allowed opacity-40",
                hasSelectedPlayer && opponentQuery && "pr-14"
              )}
            />
            {hasSelectedPlayer && opponentQuery && (
              <button
                type="button"
                onClick={handleClearOpponent}
                className="absolute inset-y-0 right-3 text-xs text-white/50 transition hover:text-white/80 focus-visible:ring-2 focus-visible:ring-violet-300/70 focus-visible:outline-none"
              >
                Clear
              </button>
            )}
            {hasSelectedPlayer &&
              opponentQuery.trim().length > 1 &&
              opponentQuery !== selectedOpponentName && (
                <div
                  aria-live="polite"
                  className="absolute top-full right-0 left-0 z-50 mt-1 max-h-40 overflow-y-auto rounded-lg border border-white/15 bg-[#101112] shadow-[0_12px_30px_rgba(0,0,0,0.8)] ring-1 ring-black"
                >
                  {opponentsQuery.isLoading ? (
                    <div className="px-3 py-2 text-xs text-white/70">
                      Loading…
                    </div>
                  ) : opponentsQuery.isError ? (
                    <div className="px-3 py-2 text-xs text-rose-300">
                      Unable to load users
                    </div>
                  ) : opponentOptions.length === 0 ? (
                    <div className="px-3 py-2 text-xs text-white/70">
                      No users found
                    </div>
                  ) : (
                    opponentOptions.map((user) => (
                      <button
                        key={user.id}
                        type="button"
                        onClick={() => handleSelectOpponent(user)}
                        className="block w-full border-t border-white/[0.08] px-3 py-2 text-left text-xs text-white/90 transition first:border-t-0 hover:bg-violet-300/10"
                      >
                        {user.username}
                      </button>
                    ))
                  )}
                </div>
              )}
          </div>
        </div>
        <fieldset className="min-w-0">
          <legend className="mb-1.5 text-xs font-medium text-white/65">
            Match type
          </legend>
          <div className="relative flex rounded-xl border border-white/10 bg-white/[0.04] p-1">
            <span
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute inset-y-1 left-1 w-[calc(33.333333%-0.166667rem)] rounded-lg border transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                type === "ALL"
                  ? "translate-x-0 border-violet-400/40 bg-[linear-gradient(145deg,rgba(167,139,250,0.18),#0f0f0f_85%)] shadow-[0_0_14px_rgba(167,139,250,0.18)]"
                  : type === "SINGLE"
                    ? "translate-x-full border-amber-400/40 bg-[linear-gradient(145deg,rgba(251,191,36,0.18),#0f0f0f_85%)] shadow-[0_0_14px_rgba(251,191,36,0.18)]"
                    : "translate-x-[200%] border-sky-400/40 bg-[linear-gradient(145deg,rgba(56,189,248,0.18),#0f0f0f_85%)] shadow-[0_0_14px_rgba(56,189,248,0.18)]"
              )}
            />
            {(["ALL", "SINGLE", "DOUBLE"] as const).map((value) => {
              const isSelected = type === value;
              const Icon =
                value === "ALL"
                  ? ListFilter
                  : value === "SINGLE"
                    ? UserRound
                    : Users;

              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onChangeType(value)}
                  className={cn(
                    "relative z-10 inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-transparent px-2 py-1.5 text-xs font-medium transition-colors",
                    isSelected && value === "ALL" && "text-violet-300",
                    isSelected && value === "SINGLE" && "text-amber-400",
                    isSelected && value === "DOUBLE" && "text-sky-400",
                    !isSelected &&
                      "border-transparent text-white/55 hover:text-white"
                  )}
                >
                  <Icon aria-hidden="true" className="size-3.5" />
                  {value === "ALL"
                    ? "All"
                    : value === "SINGLE"
                      ? "Single"
                      : "Double"}
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="min-w-0">
          <legend className="mb-1.5 text-xs font-medium text-white/65">
            Result
          </legend>
          <div className="relative flex rounded-xl border border-white/10 bg-white/[0.04] p-1">
            <span
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute inset-y-1 left-1 w-[calc(33.333333%-0.166667rem)] rounded-lg border transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                result === "ALL"
                  ? "translate-x-0 border-violet-400/40 bg-[linear-gradient(145deg,rgba(167,139,250,0.18),#0f0f0f_85%)] shadow-[0_0_14px_rgba(167,139,250,0.18)]"
                  : result === "WON"
                    ? "translate-x-full border-emerald-400/40 bg-[linear-gradient(145deg,rgba(52,211,153,0.18),#0f0f0f_85%)] shadow-[0_0_14px_rgba(52,211,153,0.18)]"
                    : "translate-x-[200%] border-rose-400/40 bg-[linear-gradient(145deg,rgba(251,113,133,0.18),#0f0f0f_85%)] shadow-[0_0_14px_rgba(251,113,133,0.18)]"
              )}
            />
            {(["ALL", "WON", "LOST"] as const).map((value) => {
              const isDisabled = !hasSelectedPlayer && value !== "ALL";
              const isSelected = result === value;
              const Icon =
                value === "ALL"
                  ? ListFilter
                  : value === "WON"
                    ? CircleCheck
                    : CircleX;

              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={result === value}
                  disabled={isDisabled}
                  onClick={() => onChangeResult(value)}
                  className={cn(
                    "relative z-10 inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-transparent px-2 py-1.5 text-xs font-medium transition-colors",
                    isSelected && value === "ALL" && "text-violet-300",
                    isSelected && value === "WON" && "text-emerald-400",
                    isSelected && value === "LOST" && "text-rose-400",
                    !isSelected &&
                      "border-transparent text-white/55 hover:text-white",
                    isDisabled && "cursor-not-allowed opacity-30"
                  )}
                >
                  <Icon aria-hidden="true" className="size-3.5" />
                  {value === "ALL" ? "All" : value === "WON" ? "Won" : "Lost"}
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>
    </section>
  );
}
