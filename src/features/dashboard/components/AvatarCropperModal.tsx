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
  open: boolean;
  initialAvatar?: string | null;
  onClose: () => void;
  onSave: (file: File) => void;
}

export function AvatarCropperModal({
  open,
  initialAvatar,
  onClose,
  onSave,
}: AvatarCropperModalProps) {
  const [image, setImage] = useState<string | null>(null);
  const [hasSelectedFile, setHasSelectedFile] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] =
    useState<CroppedAreaPixels | null>(null);

  const imgRef = useRef<HTMLImageElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    if (open) {
      setImage(initialAvatar ?? null);
      setHasSelectedFile(false);
      setSelectedFileName(null);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setCroppedAreaPixels(null);
    } else {
      setImage(null);
      setHasSelectedFile(false);
      setSelectedFileName(null);
      setCroppedAreaPixels(null);
    }
  }, [open, initialAvatar]);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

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
    setHasSelectedFile(true);
    setSelectedFileName(file.name);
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
    if (!hasSelectedFile || !imgRef.current || !croppedAreaPixels) {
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
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#08070b]/80 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="avatar-cropper-title"
      onMouseDown={onClose}
    >
      <div
        className="my-auto w-full max-w-md overflow-hidden rounded-[1.5rem] border border-violet-300/20 bg-[radial-gradient(ellipse_at_100%_0%,rgba(139,92,246,0.12),transparent_38%),linear-gradient(145deg,#19161f,#100f12_62%)] shadow-[0_24px_80px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.06)]"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.07] px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-violet-300/15 bg-violet-300/10 text-violet-200">
              <ImagePlus aria-hidden="true" className="size-5" />
            </span>
            <div className="min-w-0">
              <h2
                id="avatar-cropper-title"
                className="text-sm font-semibold tracking-tight text-white"
              >
                Update your avatar
              </h2>
              <p className="mt-1 text-xs text-white/45">
                Choose a photo and frame it just right.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-8 shrink-0 items-center justify-center rounded-lg text-white/45 transition hover:bg-white/[0.07] hover:text-white focus-visible:ring-2 focus-visible:ring-violet-300/60 focus-visible:outline-none"
            aria-label="Close avatar editor"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div>
            <p className="mb-2 text-[10px] font-semibold tracking-[0.14em] text-white/45 uppercase">
              Photo
            </p>
            <div className="flex min-w-0 items-center gap-3 rounded-xl border border-white/[0.08] bg-black/20 p-2">
              <button
                type="button"
                onClick={handleChooseFile}
                className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border border-violet-200/20 bg-violet-300/10 px-3 text-xs font-semibold text-violet-100 transition hover:border-violet-200/35 hover:bg-violet-300/15 focus-visible:ring-2 focus-visible:ring-violet-300/60 focus-visible:outline-none"
              >
                <ImagePlus aria-hidden="true" className="size-3.5" />
                Choose photo
              </button>
              <span
                className="min-w-0 truncate text-xs text-white/55"
                title={selectedFileName ?? undefined}
              >
                {selectedFileName ?? "No photo selected"}
              </span>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={onFileChange}
            className="sr-only"
          />

          {image && hasSelectedFile && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-semibold tracking-[0.14em] text-white/45 uppercase">
                  Crop preview
                </p>
                <span className="rounded-full border border-violet-200/15 bg-violet-300/[0.07] px-2 py-1 text-[10px] font-medium text-violet-100/70">
                  1:1 · round
                </span>
              </div>
              <div className="relative mx-auto aspect-square w-full max-w-64 overflow-hidden rounded-2xl border border-violet-200/20 bg-[#09080b] shadow-[0_0_0_4px_rgba(167,139,250,0.04)]">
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

              <div className="rounded-xl border border-white/[0.07] bg-black/15 px-3 py-2.5">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label
                    htmlFor="avatar-zoom"
                    className="flex items-center gap-1.5 text-xs font-medium text-white/70"
                  >
                    <ZoomIn
                      aria-hidden="true"
                      className="size-3.5 text-violet-200/80"
                    />
                    Zoom
                  </label>
                  <span className="text-[10px] font-medium text-white/40 tabular-nums">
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
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-violet-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-300"
                  aria-label="Zoom avatar crop"
                />
                <p className="mt-2 text-[10px] text-white/40">
                  Drag the photo to reposition it.
                </p>
              </div>
            </div>
          )}

          {!hasSelectedFile && image && (
            <div className="rounded-xl border border-dashed border-violet-200/15 bg-violet-300/[0.035] px-4 py-6 text-center">
              <ImagePlus
                aria-hidden="true"
                className="mx-auto size-5 text-violet-200/60"
              />
              <p className="mt-2 text-xs font-medium text-white/75">
                Pick a photo to get started
              </p>
              <p className="mt-1 text-[10px] text-white/40">
                You can reposition and zoom before saving.
              </p>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-white/[0.07] bg-black/10 px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-lg border border-white/10 px-3 text-xs font-medium text-white/65 transition hover:border-white/20 hover:bg-white/[0.04] hover:text-white focus-visible:ring-2 focus-visible:ring-violet-300/60 focus-visible:outline-none"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={!hasSelectedFile || !image || !croppedAreaPixels}
            className="h-9 rounded-lg border border-violet-200/20 bg-violet-300 px-4 text-xs font-semibold text-[#17111e] shadow-[0_3px_14px_rgba(167,139,250,0.16)] transition hover:bg-violet-200 focus-visible:ring-2 focus-visible:ring-violet-200/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#100f12] focus-visible:outline-none disabled:cursor-not-allowed disabled:border-white/10 disabled:bg-white/10 disabled:text-white/35 disabled:shadow-none"
          >
            Save avatar
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
