import { useEffect, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  KeyRound,
  Save,
  ShieldCheck,
  UserPlus,
  UserRound,
  X,
} from "lucide-react";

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

      <section className="group relative mb-3 overflow-hidden rounded-2xl border border-white/10 bg-[#101112] shadow-[0_12px_36px_rgba(0,0,0,0.2)]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(52,211,153,0.12),transparent_48%)]" />

        <div className="relative flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-300/15 bg-emerald-300/10 text-emerald-200 shadow-inner shadow-emerald-200/5">
              <UserPlus className="h-[18px] w-[18px]" aria-hidden="true" />
            </div>

            <div className="min-w-0">
              <p className="text-[9px] font-semibold tracking-wide text-emerald-200/75 uppercase">
                Admin tools
              </p>
              <h2 className="mt-0.5 truncate text-sm font-semibold tracking-tight text-white/90">
                Create a new user
              </h2>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
            {open && (
              <button
                type="submit"
                form="create-user-form"
                disabled={createUser.isPending}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-300 px-3 py-1.5 text-xs font-semibold tracking-wide text-[#07120d] shadow-[0_6px_20px_rgba(52,211,153,0.12)] transition-colors hover:bg-emerald-200 focus-visible:ring-2 focus-visible:ring-emerald-300/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#101112] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
              >
                {createUser.isPending ? (
                  <>
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-r-transparent" />
                    Creating…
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
          <form
            id="create-user-form"
            onSubmit={onSubmit}
            className="relative border-t border-white/[0.08] bg-black/15 p-3.5 sm:p-4"
          >
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              <div className="space-y-1">
                <label
                  htmlFor="new-user-username"
                  className="block text-xs font-medium text-white/70"
                >
                  Username <span className="text-emerald-200">*</span>
                </label>

                <div className="relative">
                  <UserRound
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-white/35"
                    aria-hidden="true"
                  />
                  <input
                    id="new-user-username"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    placeholder="e.g. alex-smith"
                    autoComplete="username"
                    className="h-9 w-full rounded-lg border border-white/10 bg-white/[0.04] pr-4 pl-10 text-xs text-white transition placeholder:text-white/25 hover:border-white/15 hover:bg-white/[0.06] focus:border-emerald-300/50 focus:bg-white/[0.06] focus:ring-2 focus:ring-emerald-300/10 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="new-user-password"
                  className="block text-xs font-medium text-white/70"
                >
                  Temporary password <span className="text-emerald-200">*</span>
                </label>

                <div className="relative">
                  <KeyRound
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-white/35"
                    aria-hidden="true"
                  />
                  <input
                    id="new-user-password"
                    type={showPassword ? "text" : "password"}
                    value={temporaryPassword}
                    onChange={(event) =>
                      setTemporaryPassword(event.target.value)
                    }
                    autoComplete="new-password"
                    placeholder="Set an initial password"
                    className="h-9 w-full rounded-lg border border-white/10 bg-white/[0.04] pr-11 pl-10 text-xs text-white transition placeholder:text-white/25 hover:border-white/15 hover:bg-white/[0.06] focus:border-emerald-300/50 focus:bg-white/[0.06] focus:ring-2 focus:ring-emerald-300/10 focus:outline-none"
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    aria-pressed={showPassword}
                    className="absolute inset-y-0 right-3 flex items-center text-white/40 transition hover:text-white/80 focus-visible:text-white focus-visible:outline-none"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <p className="block text-xs font-medium text-white/70">
                  Access level
                </p>
                <div className="grid h-9 grid-cols-2 gap-1 rounded-lg border border-white/10 bg-white/[0.03] p-1">
                  <button
                    type="button"
                    aria-pressed={role === "GUEST"}
                    onClick={() => setRole("GUEST")}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-md border border-transparent px-2 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-sky-400/70 focus-visible:outline-none ${
                      role === "GUEST"
                        ? "border-sky-400/40 bg-[linear-gradient(145deg,rgba(56,189,248,0.18),#0f0f0f_85%)] text-sky-400 shadow-[0_0_14px_rgba(56,189,248,0.18)]"
                        : "text-sky-100/70 hover:bg-sky-300/10 hover:text-sky-100"
                    }`}
                  >
                    <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
                    Guest
                  </button>
                  <button
                    type="button"
                    aria-pressed={role === "ADMIN"}
                    onClick={() => setRole("ADMIN")}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-md border border-transparent px-2 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-amber-400/70 focus-visible:outline-none ${
                      role === "ADMIN"
                        ? "border-amber-400/40 bg-[linear-gradient(145deg,rgba(251,191,36,0.18),#0f0f0f_85%)] text-amber-400 shadow-[0_0_14px_rgba(251,191,36,0.18)]"
                        : "text-amber-100/70 hover:bg-amber-300/10 hover:text-amber-100"
                    }`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Admin
                  </button>
                </div>
              </div>
            </div>

            {createUser.isError && (
              <div
                role="alert"
                className="mt-3 rounded-lg border border-red-400/20 bg-red-400/[0.08] px-3 py-2 text-xs text-red-200"
              >
                {createUser.error instanceof Error
                  ? createUser.error.message
                  : "Unable to create user"}
              </div>
            )}
          </form>
        )}
      </section>
    </>
  );
}
