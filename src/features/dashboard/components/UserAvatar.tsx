import { useState } from "react";
import BoringAvatar from "boring-avatars";
import { cn } from "@/lib/utils";
import { AvatarCropperModal } from "./AvatarCropperModal";

interface UserAvatarProps {
  username: string;
  avatar?: string;
  size?: "sm" | "md" | "lg" | "xl" | "2xl";
  shape?: "circle" | "rounded";
  framed?: boolean;
  onUpload?: (file: File) => Promise<void>;
}

export function UserAvatar({
  username,
  avatar,
  size = "md",
  shape = "circle",
  framed = false,
  onUpload,
}: UserAvatarProps) {
  const [imageError, setImageError] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [cropperOpen, setCropperOpen] = useState(false);

  const sizeValue =
    size === "2xl"
      ? 112
      : size === "xl"
        ? 80
        : size === "lg"
          ? 64
          : size === "md"
            ? 48
            : 36;

  const sizeClasses =
    size === "2xl"
      ? "h-28 w-28"
      : size === "xl"
        ? "h-20 w-20"
        : size === "lg"
          ? "h-16 w-16"
          : size === "md"
            ? "h-12 w-12"
            : "h-9 w-9";

  const seed = `${username || "user"}-tt-portal`;
  const shouldShowFallback = !avatar || imageError;
  const shapeClasses = shape === "rounded" ? "rounded-2xl" : "rounded-full";

  const handleClick = () => {
    if (onUpload) {
      setCropperOpen(true);
    }
  };

  const handleSaveFromCropper = async (file: File) => {
    if (!onUpload) return;

    setIsUploading(true);
    try {
      await onUpload(file);
    } finally {
      setIsUploading(false);
      setCropperOpen(false);
    }
  };

  const canEdit = !!onUpload;

  return (
    <>
      <div
        className={cn(
          "relative inline-block",
          framed &&
            "rounded-2xl shadow-[0_0_18px_rgba(255,255,255,0.12)] ring-2 ring-white/25 ring-offset-2 ring-offset-[#0f0f0f]"
        )}
      >
        {shouldShowFallback ? (
          <div
            className={cn(
              sizeClasses,
              "inline-flex items-center justify-center overflow-hidden",
              shapeClasses
            )}
          >
            <BoringAvatar
              name={seed}
              size={sizeValue}
              variant="beam"
              square={shape === "rounded"}
            />
          </div>
        ) : (
          <img
            src={avatar}
            alt={`${username}'s avatar`}
            className={cn(
              sizeClasses,
              shapeClasses,
              "border border-white/20 object-cover shadow-md"
            )}
            onError={() => setImageError(true)}
          />
        )}

        {canEdit && (
          <>
            <button
              type="button"
              onClick={handleClick}
              disabled={isUploading}
              className={cn(
                "absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity hover:opacity-100 focus:opacity-100",
                shapeClasses
              )}
              title="Change avatar"
              aria-label="Change avatar"
            >
              <svg
                className="h-6 w-6 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                />
              </svg>
            </button>

            <input type="file" accept="image/*" className="hidden" />
          </>
        )}

        {isUploading && (
          <div
            className={cn(
              sizeClasses,
              "absolute inset-0 flex items-center justify-center bg-black/50",
              shapeClasses
            )}
          >
            <svg
              className="h-6 w-6 animate-spin text-white"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
              />
            </svg>
          </div>
        )}
      </div>

      {/* Crop modal */}
      {cropperOpen && (
        <AvatarCropperModal
          initialAvatar={avatar}
          onClose={() => setCropperOpen(false)}
          onSave={handleSaveFromCropper}
        />
      )}
    </>
  );
}
