import { useState, type FormEvent } from "react";

import { ArrowRight } from "lucide-react";

import { AuthLayout } from "../components/AuthLayout";
import { AuthLogo } from "../components/AuthLogo";
import { AuthHeader } from "../components/AuthHeader";
import { AuthCard } from "../components/AuthCard";
import { TextField } from "../components/TextField";
import { PasswordField } from "../components/PasswordField";
import { PrimaryButton } from "../components/PrimaryButton";
import { useLogin } from "../hooks/useLogin";

export function SignInPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const loginMutation = useLogin();

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    loginMutation.mutate({
      username,
      password,
    });
  };

  const isLoading = loginMutation.isPending;

  const errorMessage =
    loginMutation.error instanceof Error ? loginMutation.error.message : null;

  return (
    <AuthLayout>
      <div className="mx-auto flex w-full max-w-md flex-col items-center">
        <AuthLogo />

        <div className="mt-6 w-full">
          <AuthCard>
            <div className="mb-7">
              <AuthHeader
                title="Welcome back"
                subtitle="Sign in to pick up where your next match begins."
              />
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <TextField
                id="username"
                label="Username"
                autoComplete="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
              />

              <PasswordField
                id="password"
                label="Password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />

              {errorMessage && (
                <div className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3">
                  <p className="text-xs text-red-300">{errorMessage}</p>
                </div>
              )}

              <PrimaryButton type="submit" disabled={isLoading}>
                <span className="inline-flex items-center gap-2">
                  {isLoading ? "Signing in..." : "Continue"}
                  {!isLoading && <ArrowRight className="h-4 w-4" />}
                </span>
              </PrimaryButton>
            </form>
          </AuthCard>
        </div>

        <p className="mt-5 text-center text-xs leading-5 text-white/35">
          Your matches, rankings and progress — all in one place.
        </p>
      </div>
    </AuthLayout>
  );
}
