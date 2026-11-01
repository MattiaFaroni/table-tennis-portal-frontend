import type { ButtonHTMLAttributes, ReactNode } from "react";

interface PrimaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
}

export function PrimaryButton({ children, ...props }: PrimaryButtonProps) {
  return (
    <button
      {...props}
      className="h-12 w-full rounded-xl bg-orange-400 text-xs font-semibold text-[#17100a] shadow-[0_8px_24px_rgba(251,146,60,0.18)] transition hover:bg-orange-300 hover:shadow-[0_10px_30px_rgba(251,146,60,0.26)] active:scale-[0.99] disabled:cursor-wait disabled:opacity-70"
    >
      {children}
    </button>
  );
}
