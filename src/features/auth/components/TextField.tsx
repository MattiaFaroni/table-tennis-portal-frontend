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
        className="h-10 w-full rounded-xl border border-white/10 bg-black/25 px-3 text-xs text-white transition placeholder:text-white/30 hover:border-white/15 hover:bg-white/[0.06] focus:border-violet-300/50 focus:bg-white/[0.06] focus:ring-2 focus:ring-violet-300/10 focus:outline-none"
      />
    </div>
  );
}
