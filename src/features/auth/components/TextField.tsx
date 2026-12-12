import type { InputHTMLAttributes } from "react";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  id: string;
}

export function TextField({ label, id, ...props }: TextFieldProps) {
  return (
    <div className="space-y-1">
      <label
        htmlFor={id}
        className="block text-xs font-medium text-[var(--app-muted)]"
      >
        {label}
      </label>

      <input
        id={id}
        {...props}
        className="h-10 w-full rounded-xl border border-[var(--app-border)] bg-black/25 px-3 text-xs text-[var(--app-text)] transition-colors hover:border-[var(--app-accent)]/60 focus-visible:border-[var(--app-accent)] focus-visible:ring-2 focus-visible:ring-[var(--app-accent)]/35 focus-visible:outline-none"
      />
    </div>
  );
}
