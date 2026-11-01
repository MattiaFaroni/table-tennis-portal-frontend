interface AuthHeaderProps {
  title: string;
  subtitle?: string;
}

export function AuthHeader({ title, subtitle }: AuthHeaderProps) {
  return (
    <div className="text-left">
      <h1 className="text-[1.75rem] leading-9 font-bold tracking-tight text-white">
        {title}
      </h1>
      {subtitle && (
        <p className="mt-2 text-xs leading-5 text-white/55">{subtitle}</p>
      )}
    </div>
  );
}
