import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Search, UserRoundSearch } from "lucide-react";
import type { components } from "@/api/schema";
import { UserAvatar } from "@/features/dashboard/components/UserAvatar";
import { getAvatar } from "@/lib/avatar";
import { cn } from "@/lib/utils";

type ApiUser = components["schemas"]["UserListItemResponse"];

interface UserOption {
  id: number;
  username: string;
  avatar?: string;
}

function isUserOption(user: ApiUser): user is UserOption {
  return typeof user.id === "number" && typeof user.username === "string";
}

interface UserSearchInputProps {
  users: ApiUser[];
  selectedUserId: number | null;
  searchQuery: string;
  onSelectUser: (userId: number, username: string) => void;
  onChangeSearchQuery: (value: string) => void;
  onClearSelection?: () => void;
  isSearching?: boolean;
}

const MAX_VISIBLE_RESULTS = 6;

export function UserSearchInput({
  users,
  selectedUserId,
  searchQuery,
  onSelectUser,
  onChangeSearchQuery,
  onClearSelection,
  isSearching = false,
}: UserSearchInputProps) {
  const userOptions = useMemo(() => users.filter(isUserOption), [users]);

  const hasSelectedUser = selectedUserId != null;
  const shouldShowResults = searchQuery.trim().length > 1;

  const [stableOptions, setStableOptions] = useState<UserOption[]>([]);
  const previousQueryRef = useRef(searchQuery);
  const previousSelectedUserIdRef = useRef(selectedUserId);

  useEffect(() => {
    if (!isSearching) {
      setStableOptions(userOptions);
    }
  }, [userOptions, isSearching]);

  useEffect(() => {
    if (previousQueryRef.current !== searchQuery && !searchQuery.trim()) {
      setStableOptions([]);
    }

    previousQueryRef.current = searchQuery;
  }, [searchQuery]);

  useEffect(() => {
    const wasSelected = previousSelectedUserIdRef.current != null;
    const isNowSelected = selectedUserId != null;

    if (
      wasSelected &&
      isNowSelected &&
      previousSelectedUserIdRef.current !== selectedUserId
    ) {
      setStableOptions([]);
    }

    previousSelectedUserIdRef.current = selectedUserId;
  }, [selectedUserId]);

  const optionsToRender = isSearching ? stableOptions : userOptions;

  const handleSearchQueryChange = (value: string) => {
    onChangeSearchQuery(value);

    if (hasSelectedUser) {
      onClearSelection?.();
    }
  };

  const handleSelectUser = (user: UserOption) => {
    onSelectUser(user.id, user.username);
    onChangeSearchQuery(user.username);
  };

  const handleClear = () => {
    onChangeSearchQuery("");
    setStableOptions([]);
    onClearSelection?.();
  };

  return (
    <section className="rounded-2xl border border-violet-400/25 bg-[radial-gradient(ellipse_at_12%_0%,rgba(167,139,250,0.12),transparent_46%),linear-gradient(135deg,#171717_0%,#0f0f0f_62%)] p-3.5 shadow-[0_0_0_1px_rgba(255,255,255,0.03),0_12px_32px_rgba(0,0,0,0.18)] sm:p-4">
      <div className="mb-3 flex items-center gap-2">
        <UserRoundSearch
          aria-hidden="true"
          className="size-4 shrink-0 text-white/65"
        />
        <h2 className="text-sm font-semibold tracking-tight text-white/90">
          Choose a player
        </h2>
        <span className="hidden text-xs text-white/40 sm:inline">
          Search by username
        </span>
      </div>

      <div>
        <label htmlFor="user-search" className="sr-only">
          Username
        </label>
        <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/25 px-3 transition focus-within:border-violet-400/40">
          <Search
            aria-hidden="true"
            className="size-4 shrink-0 self-center text-white/40"
          />
          <input
            id="user-search"
            type="text"
            value={searchQuery}
            onChange={(event) => handleSearchQueryChange(event.target.value)}
            placeholder="Type a username..."
            autoComplete="off"
            className="h-8 min-w-0 flex-1 bg-transparent text-xs leading-8 text-white outline-none placeholder:text-white/35"
          />
          {(searchQuery.trim().length > 0 || hasSelectedUser) && (
            <button
              type="button"
              onClick={handleClear}
              className="shrink-0 rounded-md px-2 py-1 text-xs text-white/45 transition hover:bg-white/[0.06] hover:text-white/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {shouldShowResults && (
        <div
          className="mt-2 flex flex-wrap gap-1.5"
          aria-label="User search results"
          aria-busy={isSearching}
        >
          {optionsToRender.length > 0 ? (
            optionsToRender.slice(0, MAX_VISIBLE_RESULTS).map((user) => (
              <button
                key={user.id}
                type="button"
                onClick={() => handleSelectUser(user)}
                aria-pressed={selectedUserId === user.id}
                className={cn(
                  "flex min-w-0 items-center gap-2 rounded-xl border px-2.5 py-1.5 text-left text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300",
                  selectedUserId === user.id
                    ? "border-violet-300/30 bg-violet-300/10 text-white"
                    : "border-white/[0.07] bg-black/20 text-white/85 hover:border-violet-300/20 hover:bg-white/[0.04]"
                )}
              >
                <UserAvatar
                  username={user.username}
                  avatar={getAvatar(user.avatar)}
                  size="sm"
                />
                <span className="block min-w-0 truncate">{user.username}</span>
                {selectedUserId === user.id && (
                  <Check
                    aria-hidden="true"
                    className="size-4 shrink-0 text-white/80"
                  />
                )}
              </button>
            ))
          ) : (
            <span
              role="status"
              className="rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2 text-xs text-white/45"
            >
              {isSearching ? "Searching players..." : "No players found."}
            </span>
          )}
        </div>
      )}
    </section>
  );
}
