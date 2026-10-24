import { useEffect, useMemo, useState } from "react";
import { useUsers } from "@/features/users/hooks/useUsers";

type UserOption = {
  id: number;
  username: string;
};

type ApiUser = {
  id?: number;
  username?: string;
};

interface UserSearchSelectProps {
  label: string;
  value?: UserOption;
  onChange: (user?: UserOption) => void;
}

function isUserOption(user: ApiUser): user is UserOption {
  return typeof user.id === "number" && typeof user.username === "string";
}

export function UserSearchSelect({
  label,
  value,
  onChange,
}: UserSearchSelectProps) {
  const [query, setQuery] = useState(value?.username ?? "");

  const usersQuery = useUsers({
    q: query,
    page: 0,
    size: 8,
  });

  useEffect(() => {
    setQuery(value?.username ?? "");
  }, [value?.username]);

  const options = useMemo<UserOption[]>(() => {
    const content: ApiUser[] = usersQuery.data?.data?.content ?? [];

    return content.filter(isUserOption);
  }, [usersQuery.data]);

  const handleQueryChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextQuery = event.target.value;

    setQuery(nextQuery);

    if (!nextQuery.trim()) {
      onChange(undefined);
    }
  };

  const handleSelectUser = (user: UserOption) => {
    onChange(user);
    setQuery(user.username);
  };

  const handleClear = () => {
    onChange(undefined);
    setQuery("");
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs text-white/50">{label}</label>

      <input
        value={query}
        onChange={handleQueryChange}
        placeholder="Search user..."
        className="w-full rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs text-white transition outline-none placeholder:text-white/30 hover:bg-white/[0.07] focus:border-white/20"
      />

      {query && !value && (
        <div className="max-h-44 overflow-auto rounded-[1rem] border border-white/10 bg-[#111111]">
          {usersQuery.isLoading ? (
            <div className="px-4 py-3 text-xs text-white/50">Loading…</div>
          ) : options.length === 0 ? (
            <div className="px-4 py-3 text-xs text-white/50">
              No users found
            </div>
          ) : (
            options.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => handleSelectUser(option)}
                className="block w-full border-t border-white/5 px-4 py-3 text-left text-xs text-white/80 transition first:border-t-0 hover:bg-white/5"
              >
                {option.username}
              </button>
            ))
          )}
        </div>
      )}

      {value && (
        <div className="flex items-center justify-between rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs text-white/80">
          <span>{value.username}</span>

          <button
            type="button"
            onClick={handleClear}
            className="text-xs text-white/50 transition hover:text-white/80"
          >
            Clear
          </button>
        </div>
      )}
    </div>
  );
}
