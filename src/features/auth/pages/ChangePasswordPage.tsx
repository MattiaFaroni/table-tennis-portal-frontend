import { useState, type FormEvent } from "react";

import { useLocation, useNavigate } from "react-router-dom";

import { KeyRound, ShieldCheck } from "lucide-react";

import { AuthLayout } from "../components/AuthLayout";
import { AuthLogo } from "../components/AuthLogo";
import { AuthHeader } from "../components/AuthHeader";
import { AuthCard } from "../components/AuthCard";
import { PasswordField } from "../components/PasswordField";
import { PrimaryButton } from "../components/PrimaryButton";
import { useChangePassword } from "../hooks/useChangePassword";

interface LocationState {
  username?: string;
}

export function ChangePasswordPage() {
  const [currentPassword, setCurrentPassword] = useState("");

  const [newPassword, setNewPassword] = useState("");

  const changePasswordMutation = useChangePassword();

  const navigate = useNavigate();
  const location = useLocation();

  const state = location.state as LocationState | null;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    changePasswordMutation.mutate(
      {
        currentPassword,
        newPassword,
      },
      {
        onSuccess: () => {
          navigate("/login", {
            replace: true,
          });
        },
      }
    );
  };

  const isLoading = changePasswordMutation.isPending;

  const errorMessage =
    changePasswordMutation.error instanceof Error
      ? changePasswordMutation.error.message
      : null;

  return (
    <AuthLayout>
      <div className="mx-auto flex w-full max-w-md flex-col items-center">
        <AuthLogo />

        <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs tracking-[0.2em] text-white/45 uppercase">
          <ShieldCheck className="h-3.5 w-3.5" />
          Secure access
        </div>

        <div className="mt-6 w-full">
          <AuthCard>
            <div className="mb-6">
              <AuthHeader
                title="Change password"
                subtitle={
                  state?.username
                    ? `Welcome, ${state.username}. Please update your password to continue.`
                    : "Please update your password to continue."
                }
              />
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <PasswordField
                id="currentPassword"
                label="Current password"
                placeholder="Current password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
              />

              <PasswordField
                id="newPassword"
                label="New password"
                placeholder="New password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
              />

              {errorMessage && (
                <div className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3">
                  <p className="text-xs text-red-300">{errorMessage}</p>
                </div>
              )}

              <PrimaryButton type="submit" disabled={isLoading}>
                <span className="inline-flex items-center gap-2">
                  <KeyRound className="h-4 w-4" />

                  {isLoading ? "Updating..." : "Continue"}
                </span>
              </PrimaryButton>
            </form>
          </AuthCard>
        </div>

        <p className="mt-4 text-center text-xs text-white/35">
          Update your password to continue using the portal securely.
        </p>
      </div>
    </AuthLayout>
  );
}
