import { useState } from "react";
import {
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck,
  UserPlus,
  UserRound,
} from "lucide-react";

import { SuccessToast } from "@/components/common/SuccessToast";
import {
  AdminPanel,
  AdminPanelSaveButton,
  adminPanelInputClassName,
  adminPanelLabelClassName,
} from "@/features/admin/components/AdminPanel";
import { useCreateUser } from "../../rankings/hooks/useCreateUser";

export function CreateUserPanel() {
  const createUser = useCreateUser();

  const [open, setOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [successToast, setSuccessToast] = useState<{
    title: string;
    description: string;
  } | null>(null);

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
          setSuccessToast({
            title: "User created",
            description: `${username} has been added to the platform.`,
          });
        },
      }
    );
  };

  return (
    <>
      {successToast && (
        <SuccessToast {...successToast} onClose={() => setSuccessToast(null)} />
      )}

      <AdminPanel
        icon={UserPlus}
        title="User creation"
        open={open}
        onToggle={handleToggle}
        headerActions={
          open && (
            <AdminPanelSaveButton
              formId="create-user-form"
              isPending={createUser.isPending}
              pendingLabel="Creating…"
              showSpinner
            />
          )
        }
      >
        <form id="create-user-form" onSubmit={onSubmit}>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <div className="space-y-1">
              <label
                htmlFor="new-user-username"
                className={adminPanelLabelClassName}
              >
                Username <span className="text-violet-300">*</span>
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
                  className={`${adminPanelInputClassName} pr-4 pl-10`}
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="new-user-password"
                className={adminPanelLabelClassName}
              >
                Temporary password <span className="text-violet-300">*</span>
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
                  onChange={(event) => setTemporaryPassword(event.target.value)}
                  autoComplete="new-password"
                  placeholder="Set an initial password"
                  className={`${adminPanelInputClassName} pr-11 pl-10`}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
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
                      ? "border-sky-400/40 bg-sky-400/10 text-sky-300"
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
                  className={`inline-flex items-center justify-center gap-1.5 rounded-md border border-transparent px-2 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-violet-300/70 focus-visible:outline-none ${
                    role === "ADMIN"
                      ? "border-violet-300/40 bg-violet-300/10 text-violet-300"
                      : "text-violet-100/70 hover:bg-violet-300/10 hover:text-violet-100"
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
      </AdminPanel>
    </>
  );
}
