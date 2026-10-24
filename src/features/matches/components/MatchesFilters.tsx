import { useUsers } from "@/features/matches/hooks/useUsers";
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
    <div className="mb-4 flex flex-col gap-3 rounded-[1.5rem] border border-white/10 bg-[#0f0f0f] px-4 py-3 shadow-[0_0_0_1px_rgba(255,255,255,0.03)]">
      {/* Player */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs text-white/50">Player</span>

          <input
            value={playerQuery}
            onChange={(event) => handlePlayerQueryChange(event.target.value)}
            placeholder="Search player"
            className="flex-1 rounded-full border border-white/10 bg-[#111111] px-3 py-1 text-xs text-white outline-none placeholder:text-white/40 focus:border-white/25"
          />

          {hasSelectedPlayer && (
            <button
              type="button"
              onClick={() => {
                onChangePlayerQuery("");
                onChangePlayer(null);
              }}
              className="rounded-full border border-white/10 px-2 py-1 text-xs text-white/60 hover:bg-white/10 hover:text-white"
            >
              Clear
            </button>
          )}
        </div>

        {playersQuery.isSuccess &&
          playerOptions.length > 0 &&
          playerQuery.trim().length > 1 &&
          playerQuery !== selectedPlayerName && (
            <div className="mt-1 flex flex-wrap gap-1">
              {playerOptions.map((user) => (
                <button
                  key={user.id}
                  type="button"
                  onClick={() => handleSelectPlayer(user)}
                  className="rounded-full bg-white/5 px-3 py-1 text-xs text-white/80 hover:bg-white/10"
                >
                  {user.username}
                </button>
              ))}
            </div>
          )}
      </div>

      {/* Type */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-white/50">Type</span>

        {(["ALL", "SINGLE", "DOUBLE"] as const).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => onChangeType(value)}
            className={cn(
              "rounded-full px-3 py-1 text-xs transition",
              type === value
                ? "bg-white text-black"
                : "bg-white/5 text-white/70 hover:bg-white/10"
            )}
          >
            {value === "ALL" ? "All" : value === "SINGLE" ? "Single" : "Double"}
          </button>
        ))}
      </div>

      {/* Result */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-white/50">Result</span>

        {(["ALL", "WON", "LOST"] as const).map((value) => {
          const isDisabled = !hasSelectedPlayer && value !== "ALL";

          return (
            <button
              key={value}
              type="button"
              disabled={isDisabled}
              onClick={() => onChangeResult(value)}
              className={cn(
                "rounded-full px-3 py-1 text-xs transition",
                result === value
                  ? "bg-white text-black"
                  : "bg-white/5 text-white/70 hover:bg-white/10",
                isDisabled && "cursor-not-allowed opacity-30 hover:bg-white/5"
              )}
            >
              {value === "ALL" ? "All" : value === "WON" ? "Won" : "Lost"}
            </button>
          );
        })}
      </div>

      {/* Opponent */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs text-white/50">Opponent</span>

          <input
            value={opponentQuery}
            disabled={!hasSelectedPlayer}
            onChange={(event) => onChangeOpponentQuery(event.target.value)}
            placeholder={
              hasSelectedPlayer ? "Search opponent" : "Select a player first"
            }
            className={cn(
              "flex-1 rounded-full border border-white/10 bg-[#111111] px-3 py-1 text-xs text-white outline-none placeholder:text-white/40 focus:border-white/25",
              !hasSelectedPlayer && "cursor-not-allowed opacity-40"
            )}
          />

          {hasSelectedPlayer && opponentQuery && (
            <button
              type="button"
              onClick={handleClearOpponent}
              className="rounded-full border border-white/10 px-2 py-1 text-xs text-white/60 hover:bg-white/10 hover:text-white"
            >
              Clear
            </button>
          )}
        </div>

        {hasSelectedPlayer &&
          opponentsQuery.isSuccess &&
          opponentOptions.length > 0 &&
          opponentQuery.trim().length > 1 &&
          opponentQuery !== selectedOpponentName && (
            <div className="mt-1 flex flex-wrap gap-1">
              {opponentOptions.map((user) => (
                <button
                  key={user.id}
                  type="button"
                  onClick={() => handleSelectOpponent(user)}
                  className="rounded-full bg-white/5 px-3 py-1 text-xs text-white/80 hover:bg-white/10"
                >
                  {user.username}
                </button>
              ))}
            </div>
          )}
      </div>
    </div>
  );
}
