import { useState, type InputHTMLAttributes } from "react";

import { Eye, EyeOff } from "lucide-react";

interface PasswordFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  id: string;
}

export function PasswordField({ label, id, ...props }: PasswordFieldProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-xs font-medium text-white/90">
        {label}
      </label>

      <div className="relative">
        <input
          id={id}
          type={showPassword ? "text" : "password"}
          {...props}
          className="h-12 w-full rounded-2xl border border-white/8 bg-[#121212] px-4 pr-12 text-xs text-white transition outline-none placeholder:text-white/35 focus:border-white/20 focus:bg-[#141414]"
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
