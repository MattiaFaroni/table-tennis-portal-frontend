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
      <label htmlFor={id} className="block text-xs font-medium text-white/70">
        {label}
      </label>

      <div className="relative">
        <input
          id={id}
          type={showPassword ? "text" : "password"}
          {...props}
          className="h-9 w-full rounded-lg border border-white/10 bg-white/[0.04] px-4 pr-12 text-xs text-white transition placeholder:text-white/30 hover:border-white/15 hover:bg-white/[0.06] focus:border-violet-400/50 focus:bg-white/[0.06] focus:ring-2 focus:ring-violet-400/10 focus:outline-none"
        />

        <button
          type="button"
          onClick={() => setShowPassword((value) => !value)}
          className="absolute top-1/2 right-4 -translate-y-1/2 text-white/45 transition hover:text-white/80"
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
