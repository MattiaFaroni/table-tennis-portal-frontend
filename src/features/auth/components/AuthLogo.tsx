export function AuthLogo() {
  return (
    <div className="mb-7 flex items-center justify-center gap-3">
      <img
        src="/android-chrome-192x192.png"
        alt=""
        aria-hidden="true"
        className="h-10 w-10 shrink-0 object-contain"
      />
      <div>
        <p className="text-xs font-semibold tracking-[0.06em] text-white">
          Table Tennis Portal
        </p>
        <p className="mt-0.5 text-[9px] tracking-wide text-white/40 uppercase">
          Your game, in focus
        </p>
      </div>
    </div>
  );
}
