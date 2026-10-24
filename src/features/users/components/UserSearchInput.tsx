import { useEffect, useRef, useState } from "react";
import type { components } from "@/api/schema";

type ApiUser = components["schemas"]["UserListItemResponse"];

interface UserOption {
  id: number;
  username: string;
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
  const userOptions: UserOption[] = users.filter(isUserOption);

  const hasSelectedUser = selectedUserId != null;
  const shouldShowResults = searchQuery.trim().length > 1;

  const [stableOptions, setStableOptions] = useState<UserOption[]>([]);
  const previousQueryRef = useRef(searchQuery);
  const previousSelectedUserIdRef = useRef(selectedUserId);

  useEffect(() => {
    if (!isSearching) {
      setStableOptions(userOptions);
    }
  }, [users, isSearching]);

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
    <div className="flex flex-col gap-2 rounded-[1.5rem] border border-white/10 bg-[#0f0f0f] px-4 py-3 shadow-[0_0_0_1px_rgba(255,255,255,0.03)]">
      <span className="text-xs text-white/50">
        Enter a username to search and select a user.
      </span>

      <div className="flex items-center gap-2">
        <span className="text-xs text-white/50">User</span>

        <input
          value={searchQuery}
          onChange={(event) => handleSearchQueryChange(event.target.value)}
          placeholder="Search user"
          className="flex-1 rounded-full border border-white/10 bg-[#111111] px-3 py-1 text-xs text-white outline-none placeholder:text-white/40 focus:border-white/25"
        />

        {(searchQuery.trim().length > 0 || hasSelectedUser) && (
          <button
            type="button"
            onClick={handleClear}
            className="rounded-full border border-white/10 px-2 py-1 text-xs text-white/60 hover:bg-white/10 hover:text-white"
          >
            Clear
          </button>
        )}
      </div>

      {shouldShowResults && (
        <div className="mt-1 flex min-h-[30px] flex-wrap gap-1">
          {optionsToRender.length > 0 ? (
            optionsToRender.slice(0, MAX_VISIBLE_RESULTS).map((user) => (
              <button
                key={user.id}
                type="button"
                onClick={() => handleSelectUser(user)}
                className="rounded-full bg-white/5 px-3 py-1 text-xs text-white/80 transition hover:bg-white/10"
              >
                {user.username}
              </button>
            ))
          ) : (
            <span className="px-1 py-1 text-xs text-white/35">
              {isSearching ? "Searching…" : "No users found"}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
