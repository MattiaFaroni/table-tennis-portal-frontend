import type { InputHTMLAttributes } from "react";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  id: string;
}

export function TextField({ label, id, ...props }: TextFieldProps) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-xs font-medium text-white/90">
        {label}
      </label>

      <input
        id={id}
        {...props}
        className="h-12 w-full rounded-2xl border border-white/8 bg-[#121212] px-4 text-xs text-white transition outline-none placeholder:text-white/35 focus:border-white/20 focus:bg-[#141414]"
      />
    </div>
  );
}
