import type { ReactNode } from "react";

interface AuthLayoutProps {
  children: ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-x-hidden bg-[var(--app-page)] px-4 py-8 text-[var(--app-text)] sm:py-12">
      <div className="relative z-10 w-full max-w-[400px]">{children}</div>
    </div>
  );
}
