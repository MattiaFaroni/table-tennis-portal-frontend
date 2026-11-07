import type { ReactNode } from "react";

interface AuthCardProps {
  children: ReactNode;
}

export function AuthCard({ children }: AuthCardProps) {
  return (
    <div className="rounded-[1.5rem] border border-violet-400/25 bg-[radial-gradient(ellipse_at_12%_0%,rgba(167,139,250,0.12),transparent_46%),linear-gradient(135deg,#171717_0%,#0f0f0f_62%)] p-5 shadow-[0_0_0_1px_rgba(255,255,255,0.03),0_24px_64px_rgba(0,0,0,0.3)] backdrop-blur-xl sm:p-6">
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
