import { Trophy } from "lucide-react";

export function AuthLogo() {
  return (
    <div className="mb-8 flex justify-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-black shadow-[0_0_0_1px_rgba(255,255,255,0.08)]">
        <Trophy className="h-7 w-7" />
      </div>
    </div>
  );
}
