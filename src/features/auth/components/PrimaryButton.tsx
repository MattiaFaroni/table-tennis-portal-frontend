import type { ButtonHTMLAttributes, ReactNode } from "react";

interface PrimaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
}

export function PrimaryButton({ children, ...props }: PrimaryButtonProps) {
  return (
    <button
      {...props}
      className="min-h-10 w-full rounded-xl border border-[var(--app-accent)]/30 bg-[var(--app-accent)] px-4 py-2 text-sm font-semibold tracking-wide text-[#0b0b0b] transition-[filter,transform] hover:brightness-110 focus-visible:ring-2 focus-visible:ring-[var(--app-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--app-page)] focus-visible:outline-none active:scale-[0.99] disabled:cursor-wait disabled:opacity-70"
    >
      {children}
    </button>
  );
}
