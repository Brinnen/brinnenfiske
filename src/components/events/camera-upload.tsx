"use client";

import { useRef, useState, useTransition } from "react";
import { compressImage, formatBytes } from "@/lib/compress-image";

export function CameraUpload({
  onUpload,
  captionName = "caption",
  submitLabel = "Ladda upp",
}: {
  eventId?: string;
  onUpload: (formData: FormData) => Promise<{ error?: string } | void>;
  captionName?: string;
  submitLabel?: string;
}) {
  const cameraRef = useRef<HTMLInputElement>(null);
  const libraryRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function pickFile(next: File | null) {
    setError(null);
    setStatus(null);
    setFile(next);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(next ? URL.createObjectURL(next) : null);
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => cameraRef.current?.click()}
        >
          Ta foto
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => libraryRef.current?.click()}
        >
          Från bibliotek
        </button>
      </div>

      <input
        ref={cameraRef}
        type="file"
        accept="image/*,image/heic,image/heif,.heic,.heif,.jpg,.jpeg,.png,.webp,.avif"
        capture="environment"
        className="hidden"
        onChange={(e) => pickFile(e.target.files?.[0] || null)}
      />
      <input
        ref={libraryRef}
        type="file"
        accept="image/*,image/heic,image/heif,.heic,.heif,.jpg,.jpeg,.png,.webp,.avif"
        className="hidden"
        onChange={(e) => pickFile(e.target.files?.[0] || null)}
      />

      {preview && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={preview}
          alt="Förhandsvisning"
          className="max-h-64 w-full rounded-2xl object-cover"
        />
      )}

      {file && (
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!file) return;
            const form = e.currentTarget;
            const formData = new FormData(form);
            startTransition(async () => {
              try {
                setError(null);
                setStatus("Optimerar bild…");
                const originalSize = file.size;
                const optimized = await compressImage(file);
                formData.set("file", optimized);

                if (optimized.size < originalSize) {
                  setStatus(
                    `Komprimerad ${formatBytes(originalSize)} → ${formatBytes(optimized.size)}. Laddar upp…`,
                  );
                } else {
                  setStatus("Laddar upp…");
                }

                const result = await onUpload(formData);
                if (result && "error" in result && result.error) {
                  setError(result.error);
                  setStatus(null);
                } else {
                  pickFile(null);
                }
              } catch {
                setStatus(null);
                setError(
                  "Kunde inte ladda upp bilden. Prova en mindre fil (max 20 MB).",
                );
              }
            });
          }}
        >
          <input
            className="input"
            name={captionName}
            placeholder="Bildtext (valfritt)"
          />
          <p className="text-xs text-muted truncate">
            {file.name} · {formatBytes(file.size)}
          </p>
          <button className="btn btn-primary w-full" type="submit" disabled={pending}>
            {pending ? status || "Laddar upp…" : submitLabel}
          </button>
        </form>
      )}

      {error && <p className="text-sm text-danger">{error}</p>}
      <p className="text-xs text-muted">
        Bilder komprimeras automatiskt innan uppladdning (max ca 2048 px).
      </p>
    </div>
  );
}
