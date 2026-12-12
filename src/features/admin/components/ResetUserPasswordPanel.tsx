import { useEffect, useRef, useState, type FormEvent } from "react";

import { Eye, EyeOff, KeyRound, Search } from "lucide-react";

import { SuccessToast } from "@/components/common/SuccessToast";
import {
  AdminPanel,
  AdminPanelSaveButton,
  adminPanelInputClassName,
  adminPanelLabelClassName,
} from "@/features/admin/components/AdminPanel";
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

  const [successToast, setSuccessToast] = useState<{
    title: string;
    description: string;
  } | null>(null);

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
          setSuccessToast({
            title: "Password changed",
            description: `The password for ${selectedUser.username} has been updated.`,
          });
          resetForm();
          setOpen(false);
        },
      }
    );
  };

  const searchResults = userSearchQuery.data?.data?.content ?? [];

  return (
    <>
      {successToast && (
        <SuccessToast {...successToast} onClose={() => setSuccessToast(null)} />
      )}

      <AdminPanel
        icon={KeyRound}
        title="Password reset"
        open={open}
        onToggle={handleToggle}
        headerActions={
          open && (
            <AdminPanelSaveButton
              formId="reset-user-password-form"
              isPending={resetUserPasswordMutation.isPending}
              pendingLabel="Resetting…"
              showSpinner
            />
          )
        }
      >
        <form
          id="reset-user-password-form"
          onSubmit={handleSubmit}
          className="space-y-3"
        >
          <div ref={containerRef} className="relative space-y-1">
            <label
              htmlFor="reset-user-search"
              className={adminPanelLabelClassName}
            >
              User <span className="text-violet-300">*</span>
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
                  className={`${adminPanelInputClassName} pr-4 pl-10`}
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
                className={adminPanelLabelClassName}
              >
                New password <span className="text-violet-300">*</span>
              </label>

              <div className="relative">
                <input
                  id="reset-new-password"
                  type={showNewPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  className={`${adminPanelInputClassName} pr-11 pl-3.5`}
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
                className={adminPanelLabelClassName}
              >
                Confirm password <span className="text-violet-300">*</span>
              </label>

              <div className="relative">
                <input
                  id="reset-confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className={`${adminPanelInputClassName} pr-11 pl-3.5`}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-3 flex items-center text-white/40 transition hover:text-white/80 focus-visible:text-white focus-visible:outline-none"
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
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
      </AdminPanel>
    </>
  );
}
