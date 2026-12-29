import type { ReactNode } from "react";
import { Footer } from "@/components/layout/Footer";

interface AuthLayoutProps {
  children: ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-[var(--app-page)] text-[var(--app-text)]">
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-[400px]">{children}</div>
      </main>
      <Footer />
    </div>
  );
}
