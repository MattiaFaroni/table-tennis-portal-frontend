import { useState, type InputHTMLAttributes } from "react";

import { Eye, EyeOff } from "lucide-react";

interface PasswordFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  id: string;
}

export function PasswordField({ label, id, ...props }: PasswordFieldProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="space-y-1">
      <label
        htmlFor={id}
        className="block text-xs font-medium text-[var(--app-muted)]"
      >
        {label}
      </label>

      <div className="relative">
        <input
          id={id}
          type={showPassword ? "text" : "password"}
          {...props}
          className="h-10 w-full rounded-xl border border-[var(--app-border)] bg-black/25 px-3 pr-12 text-xs text-[var(--app-text)] transition-colors hover:border-[var(--app-accent)]/60 focus-visible:border-[var(--app-accent)] focus-visible:ring-2 focus-visible:ring-[var(--app-accent)]/35 focus-visible:outline-none"
        />

        <button
          type="button"
          onClick={() => setShowPassword((value) => !value)}
          className="absolute top-1/2 right-1 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--app-muted)] transition-colors hover:bg-white/5 hover:text-[var(--app-text)] focus-visible:ring-2 focus-visible:ring-[var(--app-accent)] focus-visible:outline-none"
          aria-label={showPassword ? "Hide password" : "Show password"}
        >
          {showPassword ? (
            <EyeOff className="h-4 w-4" />
          ) : (
            <Eye className="h-4 w-4" />
          )}
        </button>
      </div>
    </div>
  );
}
