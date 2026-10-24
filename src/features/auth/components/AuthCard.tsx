import type { ReactNode } from "react";

interface AuthCardProps {
  children: ReactNode;
}

export function AuthCard({ children }: AuthCardProps) {
  return (
    <div className="rounded-[2rem] border border-white/10 bg-[#0f0f0f] p-8 shadow-[0_0_0_1px_rgba(255,255,255,0.03)] backdrop-blur">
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
