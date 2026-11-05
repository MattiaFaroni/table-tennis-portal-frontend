import { useEffect, useRef, useState, type FormEvent } from "react";

import {
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  KeyRound,
  Save,
  Search,
  X,
} from "lucide-react";

import { useResetUserPassword } from "@/features/users/hooks/useResetUserPassword";
import { useUsers } from "@/features/users/hooks/useUsers";

const MIN_PASSWORD_LENGTH = 8;

interface SelectedUser {
  id: number;
  username: string;
}

export function ResetUserPasswordPanel() {
  const [open, setOpen] = useState(false);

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

  const handleToggle = () => {
    if (!open) {
      resetForm();
      resetUserPasswordMutation.reset();
      setValidationError(null);
    }

    setOpen((value) => !value);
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
          setOpen(false);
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

      <section className="group relative mb-3 overflow-hidden rounded-2xl border border-white/10 bg-[#101112] shadow-[0_12px_36px_rgba(0,0,0,0.2)]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(52,211,153,0.12),transparent_48%)]" />

        <div className="relative">
          <div className="flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-300/15 bg-emerald-300/10 text-emerald-200 shadow-inner shadow-emerald-200/5">
                <KeyRound className="h-[18px] w-[18px]" aria-hidden="true" />
              </div>

              <div className="min-w-0">
                <p className="text-[9px] font-semibold tracking-wide text-emerald-200/75 uppercase">
                  Admin tools
                </p>
                <h2 className="mt-0.5 truncate text-sm font-semibold tracking-tight text-white/90">
                  Reset user password
                </h2>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
              {open && (
                <button
                  type="submit"
                  form="reset-user-password-form"
                  disabled={resetUserPasswordMutation.isPending}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-300 px-3 py-1.5 text-xs font-semibold tracking-wide text-[#07120d] shadow-[0_6px_20px_rgba(52,211,153,0.12)] transition-colors hover:bg-emerald-200 focus-visible:ring-2 focus-visible:ring-emerald-300/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#101112] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {resetUserPasswordMutation.isPending ? (
                    <>
                      <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-r-transparent" />
                      Resetting…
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
                onClick={handleToggle}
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
            <div className="relative border-t border-white/[0.08] bg-black/15 p-3.5 sm:p-4">
              <form
                id="reset-user-password-form"
                onSubmit={handleSubmit}
                className="space-y-3"
              >
                <div ref={containerRef} className="relative space-y-1">
                  <label
                    htmlFor="reset-user-search"
                    className="block text-xs font-medium text-white/70"
                  >
                    User <span className="text-emerald-200">*</span>
                  </label>

                  {selectedUser ? (
                    <div className="flex h-9 items-center justify-between rounded-lg border border-white/10 bg-white/[0.04] px-3.5">
                      <span className="text-xs text-white">
                        {selectedUser.username}
                      </span>

                      <button
                        type="button"
                        onClick={handleClearSelectedUser}
                        className="text-xs font-semibold text-white/45 transition hover:text-white/80"
                        aria-label="Clear selected user"
                      >
                        Clear
                      </button>
                    </div>
                  ) : (
                    <div className="relative">
                      <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-white/35" />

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
                        className="h-9 w-full rounded-lg border border-white/10 bg-white/[0.04] pr-4 pl-10 text-xs text-white transition placeholder:text-white/25 hover:border-white/15 hover:bg-white/[0.06] focus:border-emerald-300/50 focus:bg-white/[0.06] focus:ring-2 focus:ring-emerald-300/10 focus:outline-none"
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

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label
                      htmlFor="reset-new-password"
                      className="block text-xs font-medium text-white/70"
                    >
                      New password <span className="text-emerald-200">*</span>
                    </label>

                    <div className="relative">
                      <input
                        id="reset-new-password"
                        type={showNewPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={newPassword}
                        onChange={(event) => setNewPassword(event.target.value)}
                        className="h-9 w-full rounded-lg border border-white/10 bg-white/[0.04] pr-11 pl-3.5 text-xs text-white transition placeholder:text-white/25 hover:border-white/15 hover:bg-white/[0.06] focus:border-emerald-300/50 focus:bg-white/[0.06] focus:ring-2 focus:ring-emerald-300/10 focus:outline-none"
                        required
                      />

                      <button
                        type="button"
                        onClick={() => setShowNewPassword((prev) => !prev)}
                        className="absolute inset-y-0 right-3 flex items-center text-white/40 transition hover:text-white/80 focus-visible:text-white focus-visible:outline-none"
                        aria-label={
                          showNewPassword ? "Hide password" : "Show password"
                        }
                      >
                        {showNewPassword ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="reset-confirm-password"
                      className="block text-xs font-medium text-white/70"
                    >
                      Confirm password{" "}
                      <span className="text-emerald-200">*</span>
                    </label>

                    <div className="relative">
                      <input
                        id="reset-confirm-password"
                        type={showConfirmPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(event) =>
                          setConfirmPassword(event.target.value)
                        }
                        className="h-9 w-full rounded-lg border border-white/10 bg-white/[0.04] pr-11 pl-3.5 text-xs text-white transition placeholder:text-white/25 hover:border-white/15 hover:bg-white/[0.06] focus:border-emerald-300/50 focus:bg-white/[0.06] focus:ring-2 focus:ring-emerald-300/10 focus:outline-none"
                        required
                      />

                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        className="absolute inset-y-0 right-3 flex items-center text-white/40 transition hover:text-white/80 focus-visible:text-white focus-visible:outline-none"
                        aria-label={
                          showConfirmPassword
                            ? "Hide password"
                            : "Show password"
                        }
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {validationError && (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-400/20 bg-red-400/[0.08] px-3 py-2 text-xs text-red-200"
                  >
                    {validationError}
                  </div>
                )}

                {resetUserPasswordMutation.isError && !validationError && (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-400/20 bg-red-400/[0.08] px-3 py-2 text-xs text-red-200"
                  >
                    Unable to reset password. Please try again.
                  </div>
                )}
              </form>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
