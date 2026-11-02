import { Trophy } from "lucide-react";

export function AuthLogo() {
  return (
    <div className="mb-8 flex items-center justify-center gap-3">
      <div className="group relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-[#202020] shadow-[0_8px_20px_rgba(0,0,0,0.25)]">
        <Trophy className="h-5 w-5 text-violet-400 transition-[filter] duration-300 group-hover:drop-shadow-[0_0_8px_rgba(167,139,250,0.9)]" />
      </div>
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
