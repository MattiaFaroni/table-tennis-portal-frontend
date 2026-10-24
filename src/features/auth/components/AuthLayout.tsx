import type { ReactNode } from "react";

interface AuthLayoutProps {
  children: ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0b0b0b] px-4 text-white">
      <div className="w-full max-w-[460px]">{children}</div>
    </div>
  );
}
