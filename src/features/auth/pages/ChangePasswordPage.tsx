import { useState, type FormEvent } from "react";

import { useNavigate } from "react-router-dom";

import { ArrowRight } from "lucide-react";

import { AuthLayout } from "../components/AuthLayout";
import { AuthLogo } from "../components/AuthLogo";
import { AuthHeader } from "../components/AuthHeader";
import { AuthCard } from "../components/AuthCard";
import { PasswordField } from "../components/PasswordField";
import { PrimaryButton } from "../components/PrimaryButton";
import { useChangePassword } from "../hooks/useChangePassword";
import { useAuthStore } from "@/store/authStore";
import { queryClient } from "@/lib/queryClient";

export function ChangePasswordPage() {
  const [currentPassword, setCurrentPassword] = useState("");

  const [newPassword, setNewPassword] = useState("");

  const changePasswordMutation = useChangePassword();

  const navigate = useNavigate();

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    changePasswordMutation.mutate(
      {
        currentPassword,
        newPassword,
      },
      {
        onSuccess: () => {
          useAuthStore.getState().clearSession();
          queryClient.clear();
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

        <div className="mt-6 w-full">
          <AuthCard>
            <div className="mb-5">
              <AuthHeader
                title="Change password"
                subtitle="Please update your password to continue."
              />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <PasswordField
                id="currentPassword"
                label="Current password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
              />

              <PasswordField
                id="newPassword"
                label="New password"
                autoComplete="new-password"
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
                  {isLoading ? "Updating..." : "Continue"}
                  {!isLoading && <ArrowRight className="h-4 w-4" />}
                </span>
              </PrimaryButton>
            </form>
          </AuthCard>
        </div>

        <p className="mt-5 text-center text-xs leading-5 text-white/35">
          Update your password to continue using the portal securely.
        </p>
      </div>
    </AuthLayout>
  );
}
