import { useEffect, useRef, useState } from "react";
import Cropper from "react-easy-crop";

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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="avatar-cropper-title"
      onMouseDown={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0f0f0f] p-5 shadow-2xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <h2
          id="avatar-cropper-title"
          className="text-base font-medium text-white"
        >
          Edit avatar
        </h2>

        <div className="mt-3">
          <p className="mb-1.5 text-xs text-white/60">Choose image</p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleChooseFile}
              className="shrink-0 rounded-md border border-white/10 bg-white/10 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-white/15"
            >
              Choose file
            </button>

            <span
              className="min-w-0 truncate text-xs text-white/50"
              title={selectedFileName ?? undefined}
            >
              {selectedFileName ?? "No file selected"}
            </span>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={onFileChange}
            className="sr-only"
          />
        </div>

        {image && hasSelectedFile && (
          <div className="mt-4">
            <div className="relative mx-auto h-64 w-64 overflow-hidden rounded-xl border border-white/10">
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

            <p className="mt-3 text-center text-xs text-white/50">
              Drag the image and use your mouse wheel or trackpad to zoom.
            </p>
          </div>
        )}

        {!hasSelectedFile && image && (
          <p className="mt-4 text-center text-xs text-white/50">
            Select a new image to crop.
          </p>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-white/15 px-3 py-2 text-xs text-white/80 transition-colors hover:bg-white/5"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={!hasSelectedFile || !image || !croppedAreaPixels}
            className="rounded-md bg-blue-600 px-3 py-2 text-xs text-white transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
