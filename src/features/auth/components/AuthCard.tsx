import type { ReactNode } from "react";

interface AuthCardProps {
  children: ReactNode;
}

export function AuthCard({ children }: AuthCardProps) {
  return (
    <div className="dashboard-panel p-4 sm:p-5">
      {children}
    </div>
  );
}
