import { useState, type FormEvent } from "react";

import { LockKeyhole, ShieldCheck } from "lucide-react";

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

        <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs tracking-[0.2em] text-white/45 uppercase">
          <ShieldCheck className="h-3.5 w-3.5" />
          Secure access
        </div>

        <div className="mt-6 w-full">
          <AuthCard>
            <div className="mb-6">
              <AuthHeader
                title="Sign in"
                subtitle="Enter your credentials to continue"
              />
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <TextField
                id="username"
                label="Username"
                placeholder="Username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
              />

              <PasswordField
                id="password"
                label="Password"
                placeholder="Password"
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
                  <LockKeyhole className="h-4 w-4" />

                  {isLoading ? "Signing in..." : "Continue"}
                </span>
              </PrimaryButton>
            </form>
          </AuthCard>
        </div>

        <p className="mt-4 text-center text-xs text-white/35">
          Access your dashboard to track matches, ratings and performance.
        </p>
      </div>
    </AuthLayout>
  );
}
