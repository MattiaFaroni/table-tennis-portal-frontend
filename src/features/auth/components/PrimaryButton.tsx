import type { ButtonHTMLAttributes, ReactNode } from "react";

interface PrimaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
}

export function PrimaryButton({ children, ...props }: PrimaryButtonProps) {
  return (
    <button
      {...props}
      className="h-12 w-full rounded-2xl bg-white text-xs font-medium text-black transition hover:bg-white/90 active:scale-[0.99]"
    >
      {children}
    </button>
  );
}
