import { useMemo, useState } from "react";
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

  const options = useMemo<UserOption[]>(() => {
    const content: ApiUser[] = usersQuery.data?.data?.content ?? [];

    return content.filter(isUserOption);
  }, [usersQuery.data]);

  const handleQueryChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextQuery = event.target.value;

    setQuery(nextQuery);

    if (value && nextQuery !== value.username) {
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
    <div
      className={`relative space-y-1 ${
        query.trim() && !value ? "z-30" : "z-20"
      }`}
    >
      <label className="block text-xs font-medium text-white/70">{label}</label>

      <div className="relative">
        <input
          value={query}
          onChange={handleQueryChange}
          placeholder="Search user..."
          autoComplete="off"
          className={`h-9 w-full rounded-lg border bg-white/[0.04] pr-3 pl-3 text-xs text-white transition placeholder:text-white/25 hover:border-white/15 hover:bg-white/[0.06] focus:bg-white/[0.06] focus:ring-2 focus:outline-none ${
            value
              ? "border-emerald-300/20 focus:border-emerald-300/50 focus:ring-emerald-300/10"
              : "border-white/10 focus:border-emerald-300/50 focus:ring-emerald-300/10"
          } ${value ? "pr-14" : ""}`}
        />
        {value && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute inset-y-0 right-3 text-xs text-white/50 transition hover:text-white/80 focus-visible:ring-2 focus-visible:ring-emerald-300/70 focus-visible:outline-none"
            aria-label={`Clear ${label.toLowerCase()}`}
          >
            Clear
          </button>
        )}
      </div>

      {query.trim() && !value && (
        <div
          aria-live="polite"
          className="absolute top-full right-0 left-0 z-50 mt-1 max-h-40 overflow-y-auto rounded-lg border border-white/15 bg-[#101112] shadow-[0_12px_30px_rgba(0,0,0,0.8)] ring-1 ring-black"
        >
          {usersQuery.isLoading ? (
            <div className="px-3 py-2 text-xs text-white/70">Loading…</div>
          ) : options.length === 0 ? (
            <div className="px-3 py-2 text-xs text-white/70">
              No users found
            </div>
          ) : (
            options.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => handleSelectUser(option)}
                className="block w-full border-t border-white/[0.08] px-3 py-2 text-left text-xs text-white/90 transition first:border-t-0 hover:bg-emerald-300/10"
              >
                {option.username}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
