interface AuthHeaderProps {
  title: string;
  subtitle?: string;
}

export function AuthHeader({ title, subtitle }: AuthHeaderProps) {
  return (
    <div className="text-left">
      <h1 className="page-title">{title}</h1>
      {subtitle && (
        <p className="mt-2 text-sm leading-5 text-[var(--app-muted)]">
          {subtitle}
        </p>
      )}
    </div>
  );
}
