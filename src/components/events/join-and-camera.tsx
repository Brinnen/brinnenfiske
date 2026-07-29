"use client";

import { useRef, useState, useTransition } from "react";
import { joinEvent } from "@/app/actions";

export function JoinEventButton({ eventId }: { eventId: string }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <div className="space-y-2">
      <button
        type="button"
        className="btn btn-primary"
        disabled={pending}
        onClick={() => {
          setError(null);
          startTransition(async () => {
            const result = await joinEvent(eventId);
            if (result?.error) setError(result.error);
          });
        }}
      >
        {pending ? "Går med…" : "Gå med i evenemanget"}
      </button>
      {error && <p className="text-sm text-danger">{error}</p>}
    </div>
  );
}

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
  const [pending, startTransition] = useTransition();

  function pickFile(next: File | null) {
    setError(null);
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
            const formData = new FormData(e.currentTarget);
            formData.set("file", file);
            startTransition(async () => {
              const result = await onUpload(formData);
              if (result && "error" in result && result.error) {
                setError(result.error);
              } else {
                pickFile(null);
              }
            });
          }}
        >
          <input
            className="input"
            name={captionName}
            placeholder="Bildtext (valfritt)"
          />
          <p className="text-xs text-muted truncate">{file.name}</p>
          <button className="btn btn-primary w-full" type="submit" disabled={pending}>
            {pending ? "Laddar upp…" : submitLabel}
          </button>
        </form>
      )}

      {error && <p className="text-sm text-danger">{error}</p>}
      <p className="text-xs text-muted">
        Stödjer JPEG, PNG, HEIC/HEIF (iPhone), WebP m.fl.
      </p>
    </div>
  );
}
