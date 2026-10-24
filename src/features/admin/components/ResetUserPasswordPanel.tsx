import { useEffect, useRef, useState, type FormEvent } from "react";

import { CheckCircle2, Eye, EyeOff, Search, X } from "lucide-react";

import { useResetUserPassword } from "@/features/users/hooks/useResetUserPassword";
import { useUsers } from "@/features/users/hooks/useUsers";

const MIN_PASSWORD_LENGTH = 8;

interface SelectedUser {
  id: number;
  username: string;
}

export function ResetUserPasswordPanel() {
  const [usernameQuery, setUsernameQuery] = useState("");

  const [debouncedQuery, setDebouncedQuery] = useState("");

  const [selectedUser, setSelectedUser] = useState<SelectedUser | null>(null);

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const [newPassword, setNewPassword] = useState("");

  const [confirmPassword, setConfirmPassword] = useState("");

  const [showNewPassword, setShowNewPassword] = useState(false);

  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [validationError, setValidationError] = useState<string | null>(null);

  const [showSuccessToast, setShowSuccessToast] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  const userSearchQuery = useUsers(
    { q: debouncedQuery, page: 0, size: 8 },
    { enabled: debouncedQuery.trim().length > 0 }
  );

  const resetUserPasswordMutation = useResetUserPassword();

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedQuery(usernameQuery);
    }, 300);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [usernameQuery]);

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

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const resetForm = () => {
    setUsernameQuery("");
    setDebouncedQuery("");
    setSelectedUser(null);
    setNewPassword("");
    setConfirmPassword("");
    setShowNewPassword(false);
    setShowConfirmPassword(false);
  };

  const handleSelectUser = (user: SelectedUser) => {
    setSelectedUser(user);
    setUsernameQuery("");
    setIsDropdownOpen(false);
  };

  const handleClearSelectedUser = () => {
    setSelectedUser(null);
    setUsernameQuery("");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError(null);
    resetUserPasswordMutation.reset();

    if (!selectedUser) {
      setValidationError("Search and select a user first.");
      return;
    }

    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      setValidationError(
        `New password must be at least ${MIN_PASSWORD_LENGTH} characters long.`
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setValidationError("Passwords do not match.");
      return;
    }

    resetUserPasswordMutation.mutate(
      {
        userId: selectedUser.id,
        newPassword,
      },
      {
        onSuccess: () => {
          setShowSuccessToast(true);
          resetForm();
        },
      }
    );
  };

  const searchResults = userSearchQuery.data?.data?.content ?? [];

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
              <p className="text-xs font-medium text-white">Password reset</p>

              <p className="mt-1 text-xs text-white/60">
                The user password has been updated correctly.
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

      <div className="mt-4 rounded-[1.5rem] border border-white/10 bg-[#0f0f0f] p-5 shadow-[0_0_0_1px_rgba(255,255,255,0.03)]">
        <div className="mb-4">
          <p className="text-xs tracking-[0.18em] text-white/40 uppercase">
            Admin
          </p>

          <h1 className="mt-1 text-xs font-semibold text-white/90">
            Reset user password
          </h1>

          <p className="mt-1 text-xs text-white/50">
            Search a user by username and set a new password for their account.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div ref={containerRef} className="relative space-y-1.5">
            <label
              htmlFor="reset-user-search"
              className="block text-xs text-white/50"
            >
              User
            </label>

            {selectedUser ? (
              <div className="flex items-center justify-between rounded-full border border-white/10 bg-white/5 px-3 py-1.5">
                <span className="text-xs text-white">
                  {selectedUser.username}
                </span>

                <button
                  type="button"
                  onClick={handleClearSelectedUser}
                  className="text-white/40 transition hover:text-white/75"
                  aria-label="Clear selected user"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-white/30" />

                <input
                  id="reset-user-search"
                  type="text"
                  value={usernameQuery}
                  onChange={(event) => {
                    setUsernameQuery(event.target.value);
                    setIsDropdownOpen(true);
                  }}
                  onFocus={() => setIsDropdownOpen(true)}
                  placeholder="Search by username…"
                  autoComplete="off"
                  className="w-full rounded-full border border-white/10 bg-white/5 px-9 py-1.5 text-xs text-white transition outline-none hover:bg-white/[0.07] focus:border-white/20"
                />
              </div>
            )}

            {isDropdownOpen &&
              !selectedUser &&
              debouncedQuery.trim().length > 0 && (
                <div className="absolute z-10 mt-1 w-full overflow-hidden rounded-2xl border border-white/10 bg-[#141414] shadow-[0_10px_30px_rgba(0,0,0,0.45)]">
                  {userSearchQuery.isLoading && (
                    <p className="px-3 py-2 text-xs text-white/50">
                      Searching…
                    </p>
                  )}

                  {userSearchQuery.isError && (
                    <p className="px-3 py-2 text-xs text-red-300">
                      Unable to search users.
                    </p>
                  )}

                  {!userSearchQuery.isLoading &&
                    !userSearchQuery.isError &&
                    searchResults.length === 0 && (
                      <p className="px-3 py-2 text-xs text-white/50">
                        No users found.
                      </p>
                    )}

                  {searchResults.map((user) => (
                    <button
                      key={user.id}
                      type="button"
                      onClick={() =>
                        handleSelectUser({
                          id: user.id as number,
                          username: user.username as string,
                        })
                      }
                      className="flex w-full items-center px-3 py-2 text-left text-xs text-white/80 transition hover:bg-white/[0.07]"
                    >
                      {user.username}
                    </button>
                  ))}
                </div>
              )}
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="reset-new-password"
                className="block text-xs text-white/50"
              >
                New password
              </label>

              <div className="relative">
                <input
                  id="reset-new-password"
                  type={showNewPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  className="w-full rounded-full border border-white/10 bg-white/5 px-3 py-1.5 pr-9 text-xs text-white transition outline-none hover:bg-white/[0.07] focus:border-white/20"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-white/40 transition hover:text-white/75"
                  aria-label={
                    showNewPassword ? "Hide password" : "Show password"
                  }
                >
                  {showNewPassword ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="reset-confirm-password"
                className="block text-xs text-white/50"
              >
                Confirm password
              </label>

              <div className="relative">
                <input
                  id="reset-confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="w-full rounded-full border border-white/10 bg-white/5 px-3 py-1.5 pr-9 text-xs text-white transition outline-none hover:bg-white/[0.07] focus:border-white/20"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-white/40 transition hover:text-white/75"
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {validationError && (
            <div className="rounded-[1rem] border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
              {validationError}
            </div>
          )}

          {resetUserPasswordMutation.isError && !validationError && (
            <div className="rounded-[1rem] border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
              Unable to reset password. Please try again.
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={resetUserPasswordMutation.isPending}
              className="rounded-full border border-white/10 bg-white px-4 py-1.5 text-xs font-medium text-black transition hover:bg-white/90 disabled:opacity-50"
            >
              {resetUserPasswordMutation.isPending
                ? "Saving..."
                : "Reset password"}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
