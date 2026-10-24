interface AuthHeaderProps {
  title: string;
  subtitle?: string;
}

export function AuthHeader({ title, subtitle }: AuthHeaderProps) {
  return (
    <div className="mb-10 text-center">
      <h1 className="text-4xl font-semibold tracking-tight">{title}</h1>
      {subtitle && <p className="mt-3 text-sm text-white/55">{subtitle}</p>}
    </div>
  );
}
