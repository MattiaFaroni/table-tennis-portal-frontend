import { useEffect, useState } from "react";
import { CheckCircle2, Eye, EyeOff, X } from "lucide-react";

import { useCreateUser } from "../../rankings/hooks/useCreateUser";

export function CreateUserPanel() {
  const createUser = useCreateUser();

  const [open, setOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  const [username, setUsername] = useState("");
  const [temporaryPassword, setTemporaryPassword] = useState("");
  const [role, setRole] = useState<"ADMIN" | "GUEST">("GUEST");

  const resetForm = () => {
    setUsername("");
    setTemporaryPassword("");
    setRole("GUEST");
    setShowPassword(false);
  };

  const handleToggle = () => {
    if (!open) {
      resetForm();
      createUser.reset();
    }

    setOpen((value) => !value);
  };

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    createUser.mutate(
      {
        username,
        temporaryPassword,
        role,
      },
      {
        onSuccess: () => {
          resetForm();
          setOpen(false);
          setShowSuccessToast(true);
        },
      }
    );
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
                User created successfully
              </p>

              <p className="mt-1 text-xs text-white/60">
                The new user has been added correctly.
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
              User creation
            </h2>
          </div>

          <button
            type="button"
            onClick={handleToggle}
            className="rounded-full border border-white/10 px-4 py-1.5 text-xs text-white/80 transition hover:bg-white/5"
          >
            {open ? "Close" : "New user"}
          </button>
        </div>

        {open && (
          <form onSubmit={onSubmit} className="mt-4 space-y-4">
            <div className="grid gap-3 md:grid-cols-2">
              <div className="space-y-1.5">
                <label className="block text-xs text-white/50">Username</label>

                <input
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  className="w-full rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white transition outline-none hover:bg-white/[0.07] focus:border-white/20"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs text-white/50">
                  Temporary password
                </label>

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={temporaryPassword}
                    onChange={(event) =>
                      setTemporaryPassword(event.target.value)
                    }
                    autoComplete="new-password"
                    className="w-full rounded-full border border-white/10 bg-white/5 px-3 py-1.5 pr-10 text-xs text-white transition outline-none hover:bg-white/[0.07] focus:border-white/20"
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    aria-pressed={showPassword}
                    className="absolute inset-y-0 right-3 flex items-center text-white/45 transition hover:text-white/75"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs text-white/50">Role</label>

              <select
                value={role}
                onChange={(event) =>
                  setRole(event.target.value as "ADMIN" | "GUEST")
                }
                className="w-full rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white transition outline-none hover:bg-white/[0.07] focus:border-white/20 [&>option]:bg-[#111111] [&>option]:text-white"
              >
                <option value="GUEST">Guest</option>

                <option value="ADMIN">Admin</option>
              </select>
            </div>

            {createUser.isError && (
              <div className="rounded-[1rem] border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
                {createUser.error instanceof Error
                  ? createUser.error.message
                  : "Unable to create user"}
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={createUser.isPending}
                className="rounded-full border border-white/10 bg-white px-4 py-1.5 text-xs font-medium text-black transition hover:bg-white/90 disabled:opacity-50"
              >
                {createUser.isPending ? "Creating..." : "Create user"}
              </button>
            </div>
          </form>
        )}
      </div>
    </>
  );
}
