import type { ReactNode } from "react";

interface AuthCardProps {
  children: ReactNode;
}

export function AuthCard({ children }: AuthCardProps) {
  return (
    <div className="rounded-[1.5rem] border border-white/[0.09] bg-[#111311]/90 p-5 shadow-[0_24px_80px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.04)] backdrop-blur-xl">
      {children}
    </div>
  );
}

interface AuthHeaderProps {
  title: string;
  subtitle?: string;
}

export function AuthHeader({ title, subtitle }: AuthHeaderProps) {
  return (
    <div className="mb-10 text-center">
      <h1 className="text-4xl font-semibold tracking-tight">{title}</h1>

      {subtitle && <p className="mt-3 text-xs text-white/55">{subtitle}</p>}
    </div>
  );
}
