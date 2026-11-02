import type { ButtonHTMLAttributes, ReactNode } from "react";

interface PrimaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
}

export function PrimaryButton({ children, ...props }: PrimaryButtonProps) {
  return (
    <button
      {...props}
      className="min-h-10 w-full rounded-xl bg-violet-400 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#110b1b] shadow-[0_6px_20px_rgba(167,139,250,0.16)] transition-colors hover:bg-violet-400/90 focus-visible:ring-2 focus-visible:ring-violet-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#101112] focus-visible:outline-none active:scale-[0.99] disabled:cursor-wait disabled:opacity-70"
    >
      {children}
    </button>
  );
}
