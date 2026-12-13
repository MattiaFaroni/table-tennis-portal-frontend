import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Cropper from "react-easy-crop";
import { ImagePlus, X, ZoomIn } from "lucide-react";

type CroppedAreaPixels = {
  width: number;
  height: number;
  x: number;
  y: number;
};

export interface AvatarCropperModalProps {
  initialFile: File;
  initialImage: string;
  onClose: () => void;
  onSave: (file: File) => void;
}

export function AvatarCropperModal({
  initialFile,
  initialImage,
  onClose,
  onSave,
}: AvatarCropperModalProps) {
  const [image, setImage] = useState<string | null>(initialImage);
  const [selectedFileName, setSelectedFileName] = useState(initialFile.name);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] =
    useState<CroppedAreaPixels | null>(null);

  const imgRef = useRef<HTMLImageElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  function handleChooseFile() {
    fileInputRef.current?.click();
  }

  function onFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
    }

    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;

    setImage(url);
    setSelectedFileName(file.name);
    event.target.value = "";
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
  }

  function onCropComplete(
    _: unknown,
    nextCroppedAreaPixels: CroppedAreaPixels
  ) {
    setCroppedAreaPixels(nextCroppedAreaPixels);
  }

  function handleSave() {
    if (!imgRef.current || !croppedAreaPixels) {
      return;
    }

    const avatarSize = 512;
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    if (!context) {
      return;
    }

    const { width, height, x, y } = croppedAreaPixels;

    canvas.width = avatarSize;
    canvas.height = avatarSize;
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";

    context.drawImage(
      imgRef.current,
      x,
      y,
      width,
      height,
      0,
      0,
      avatarSize,
      avatarSize
    );

    canvas.toBlob((blob) => {
      if (!blob) {
        return;
      }

      onSave(new File([blob], "avatar.png", { type: "image/png" }));
    }, "image/png");
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="avatar-cropper-title"
      onMouseDown={onClose}
    >
      <div
        className="my-auto w-full max-w-sm overflow-hidden rounded-[1.5rem] border border-[var(--app-border)] bg-[var(--app-surface)] shadow-[0_24px_64px_rgba(0,0,0,0.5)]"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[var(--app-border)] px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[var(--app-border)] bg-[var(--app-active)] text-[var(--app-accent)]">
              <ImagePlus aria-hidden="true" className="size-5" />
            </span>
            <div className="min-w-0">
              <h2
                id="avatar-cropper-title"
                className="text-section-title font-semibold tracking-tight text-[var(--app-text)]"
              >
                Update your avatar
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-11 shrink-0 items-center justify-center rounded-full text-[var(--app-muted)] transition-colors hover:bg-[var(--app-active)] hover:text-[var(--app-text)] focus-visible:ring-2 focus-visible:ring-[var(--app-accent)] focus-visible:outline-none motion-reduce:transition-none lg:size-10"
            aria-label="Close avatar editor"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>

        <div className="space-y-4 p-4">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={handleChooseFile}
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-[var(--app-border)] bg-[var(--app-active)] px-3 text-xs font-medium text-[var(--app-accent)] transition-colors hover:border-[var(--app-accent)] hover:text-[var(--app-text)] focus-visible:ring-2 focus-visible:ring-[var(--app-accent)] focus-visible:outline-none motion-reduce:transition-none lg:h-10"
            >
              <ImagePlus aria-hidden="true" className="size-3.5" />
              Change photo
            </button>
            <span
              className="min-w-0 truncate text-xs text-[var(--app-muted)]"
              title={selectedFileName ?? undefined}
            >
              {selectedFileName ?? "No photo selected"}
            </span>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={onFileChange}
            className="sr-only"
          />

          {image && (
            <div className="space-y-4">
              <div className="relative mx-auto aspect-square w-full max-w-72 overflow-hidden rounded-2xl border border-[var(--app-border)] bg-[#0b0f0c] shadow-[0_0_0_4px_rgba(113,139,120,0.08)]">
                <Cropper
                  image={image}
                  crop={crop}
                  zoom={zoom}
                  aspect={1}
                  cropShape="round"
                  objectFit="cover"
                  showGrid
                  minZoom={1}
                  maxZoom={3}
                  zoomSpeed={0.15}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={onCropComplete}
                />

                <img
                  ref={imgRef}
                  src={image}
                  alt="Avatar crop source"
                  className="hidden"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label
                    htmlFor="avatar-zoom"
                    className="flex items-center gap-1.5 text-xs font-medium text-[var(--app-text)]"
                  >
                    <ZoomIn
                      aria-hidden="true"
                      className="size-3.5 text-[var(--app-accent)]"
                    />
                    Zoom
                  </label>
                  <span className="text-xs font-medium text-[var(--app-muted)] tabular-nums">
                    {zoom.toFixed(1)}×
                  </span>
                </div>
                <input
                  id="avatar-zoom"
                  type="range"
                  min={1}
                  max={3}
                  step={0.1}
                  value={zoom}
                  onChange={(event) => setZoom(Number(event.target.value))}
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-[var(--app-accent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--app-accent)]"
                  aria-label="Zoom avatar crop"
                />
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-[var(--app-border)] px-4 py-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-11 items-center justify-center rounded-full border border-transparent px-4 text-xs font-medium text-[var(--app-muted)] transition-colors hover:bg-[var(--app-active)] hover:text-[var(--app-text)] focus-visible:ring-2 focus-visible:ring-[var(--app-accent)] focus-visible:outline-none motion-reduce:transition-none lg:h-10"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={!image || !croppedAreaPixels}
            className="inline-flex h-11 items-center justify-center rounded-full border border-[var(--app-accent)] bg-[var(--app-accent)] px-4 text-xs font-semibold text-[var(--app-surface)] shadow-[0_3px_14px_rgba(113,139,120,0.18)] transition-colors hover:border-[var(--app-text)] focus-visible:ring-2 focus-visible:ring-[var(--app-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--app-surface)] focus-visible:outline-none disabled:cursor-not-allowed disabled:border-white/10 disabled:bg-white/10 disabled:text-white/35 disabled:shadow-none lg:h-10"
          >
            Save avatar
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
