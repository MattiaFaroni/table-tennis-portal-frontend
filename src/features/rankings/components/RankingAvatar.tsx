import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X, ZoomIn } from "lucide-react";
import { getAvatar } from "@/lib/avatar";

interface RankingAvatarProps {
  username: string;
  avatar?: string | null;
}

export function RankingAvatar({ username, avatar }: RankingAvatarProps) {
  const avatarUrl = getAvatar(avatar);

  return (
    <RankingAvatarContent
      key={avatarUrl}
      username={username}
      avatarUrl={avatarUrl}
    />
  );
}

function RankingAvatarContent({
  username,
  avatarUrl,
}: {
  username: string;
  avatarUrl?: string;
}) {
  const [imageError, setImageError] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  useEffect(() => {
    if (!isPreviewOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsPreviewOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isPreviewOpen]);

  const showFallback = !avatarUrl || imageError;

  if (showFallback) {
    return (
      <div
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-xs text-white/60"
        aria-label={`${username}'s avatar`}
        title={username}
      >
        {username.slice(0, 1).toUpperCase()}
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsPreviewOpen(true)}
        className="group relative h-8 w-8 shrink-0 overflow-hidden rounded-full"
        aria-label={`Open ${username}'s avatar`}
      >
        <img
          src={avatarUrl}
          alt={`${username}'s avatar`}
          title={username}
          className="h-8 w-8 rounded-full border border-white/10 object-cover transition duration-300 group-hover:scale-110"
          onError={() => setImageError(true)}
        />

        <span className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-full bg-black/0 text-white opacity-0 transition group-hover:bg-black/35 group-hover:opacity-100">
          <ZoomIn className="h-3.5 w-3.5" />
        </span>
      </button>

      {isPreviewOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label={`${username}'s avatar preview`}
            onMouseDown={() => setIsPreviewOpen(false)}
          >
            <div
              className="relative max-h-[90vh] max-w-[90vw]"
              onMouseDown={(event) => event.stopPropagation()}
            >
              <img
                src={avatarUrl}
                alt={`${username}'s avatar enlarged`}
                className="max-h-[85vh] max-w-[90vw] rounded-2xl border border-white/15 object-contain shadow-2xl"
              />

              <button
                type="button"
                onClick={() => setIsPreviewOpen(false)}
                className="absolute -top-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-[#151515] text-white/75 transition hover:bg-white/10 hover:text-white"
                aria-label="Close avatar preview"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
