import type { InputHTMLAttributes } from "react";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  id: string;
}

export function TextField({ label, id, ...props }: TextFieldProps) {
  return (
    <div className="space-y-4">
      <label htmlFor={id} className="text-xs font-medium text-white/75">
        {label}
      </label>

      <input
        id={id}
        {...props}
        className="h-12 w-full rounded-xl border border-white/[0.09] bg-white/[0.025] px-4 text-xs text-white transition placeholder:text-white/30 focus:border-orange-400/50 focus:bg-white/[0.04] focus:ring-4 focus:ring-orange-400/[0.08] focus:outline-none"
      />
    </div>
  );
}
