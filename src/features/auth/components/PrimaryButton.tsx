import type { ButtonHTMLAttributes, ReactNode } from "react";

interface PrimaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
}

export function PrimaryButton({ children, ...props }: PrimaryButtonProps) {
  return (
    <button
      {...props}
      className="min-h-11 w-full rounded-xl border border-violet-300/15 bg-[linear-gradient(135deg,#8b72d8_0%,#6d28d9_100%)] px-4 py-2 text-sm font-semibold tracking-wide text-white shadow-[0_6px_18px_rgba(109,40,217,0.18)] transition-[filter,box-shadow,transform] hover:shadow-[0_8px_22px_rgba(109,40,217,0.26)] hover:brightness-105 focus-visible:ring-2 focus-visible:ring-violet-300/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0f0f0f] focus-visible:outline-none active:scale-[0.99] disabled:cursor-wait disabled:opacity-70"
    >
      {children}
    </button>
  );
}
