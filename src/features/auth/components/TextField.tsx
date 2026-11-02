import type { InputHTMLAttributes } from "react";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  id: string;
}

export function TextField({ label, id, ...props }: TextFieldProps) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-xs font-medium text-white/70">
        {label}
      </label>

      <input
        id={id}
        {...props}
        className="h-9 w-full rounded-lg border border-white/10 bg-white/[0.04] px-4 text-xs text-white transition placeholder:text-white/30 hover:border-white/15 hover:bg-white/[0.06] focus:border-violet-400/50 focus:bg-white/[0.06] focus:ring-2 focus:ring-violet-400/10 focus:outline-none"
      />
    </div>
  );
}
