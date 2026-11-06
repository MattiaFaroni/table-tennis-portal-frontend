import type { ReactNode } from "react";
import { Footer } from "@/components/layout/Footer";

interface DashboardShellProps {
  children: ReactNode;
}

export function DashboardShell({ children }: DashboardShellProps) {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#0b0b0b] text-white">
      <div className="mx-auto w-full max-w-310 min-w-0 flex-1 px-4 pt-4 pb-0 sm:px-6 lg:px-8">
        {children}
      </div>
      <Footer />
    </div>
  );
}
