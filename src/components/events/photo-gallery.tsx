"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { deleteEventPhoto, uploadEventPhoto } from "@/app/actions";
import { CameraUpload } from "@/components/events/camera-upload";

export type EventPhoto = {
  id: string;
  event_id: string;
  uploaded_by: string;
  file_path: string;
  mime_type: string | null;
  caption: string | null;
  created_at: string;
};

export function PhotoGallery({
  eventId,
  initialPhotos,
  initialUrls = {},
  profiles,
  currentUserId,
}: {
  eventId: string;
  initialPhotos: EventPhoto[];
  initialUrls?: Record<string, string>;
  profiles: Record<string, string>;
  currentUserId: string;
}) {
  const router = useRouter();
  const [photos, setPhotos] = useState(initialPhotos);
  const [urls, setUrls] = useState<Record<string, string>>(initialUrls);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    setPhotos(initialPhotos);
    setUrls(initialUrls);
  }, [initialPhotos, initialUrls]);

  useEffect(() => {
    const missing = photos.filter((photo) => !urls[photo.id]);
    if (missing.length === 0) return;

    const supabase = createClient();
    let cancelled = false;

    async function loadUrls() {
      const { data } = await supabase.storage
        .from("event-photos")
        .createSignedUrls(
          missing.map((photo) => photo.file_path),
          3600,
        );

      if (cancelled || !data) return;

      const byPath = new Map(
        missing.map((photo) => [photo.file_path, photo.id] as const),
      );
      const next: Record<string, string> = {};
      for (const entry of data) {
        if (!entry.path || !entry.signedUrl) continue;
        const id = byPath.get(entry.path);
        if (id) next[id] = entry.signedUrl;
      }
      if (Object.keys(next).length) {
        setUrls((prev) => ({ ...prev, ...next }));
      }
    }

    loadUrls();
    return () => {
      cancelled = true;
    };
  }, [photos, urls]);

  return (
    <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <section className="surface h-fit rounded-3xl p-4 sm:p-6">
        <h2 className="font-display text-2xl text-brand-deep">Lägg till bild</h2>
        <p className="mt-2 text-sm text-muted">
          Ta foto direkt med mobilen eller välj från kamerarullen.
        </p>
        <div className="mt-5">
          <CameraUpload
            eventId={eventId}
            submitLabel="Ladda upp bild"
            onUpload={async (formData) => {
              const result = await uploadEventPhoto(eventId, formData);
              if (result?.error) return result;
              router.refresh();
              return result;
            }}
          />
        </div>
      </section>

      <section>
        {photos.length === 0 ? (
          <div className="surface rounded-3xl p-8 text-center text-muted">
            Inga bilder ännu. Första fotot väntar.
          </div>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {photos.map((photo) => (
              <li key={photo.id} className="surface overflow-hidden rounded-3xl">
                {urls[photo.id] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={urls[photo.id]}
                    alt={photo.caption || "Evenemangsbild"}
                    className="aspect-[4/3] w-full object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <div className="aspect-[4/3] w-full animate-pulse bg-brand-soft" />
                )}
                <div className="space-y-2 p-4">
                  {photo.caption && <p className="font-medium">{photo.caption}</p>}
                  <p className="text-xs text-muted">
                    {profiles[photo.uploaded_by] || "Okänd"} ·{" "}
                    {new Date(photo.created_at).toLocaleString("sv-SE")}
                  </p>
                  {photo.uploaded_by === currentUserId && (
                    <button
                      type="button"
                      className="btn btn-ghost px-0 py-1 text-xs text-danger"
                      disabled={pending}
                      onClick={() => {
                        startTransition(async () => {
                          await deleteEventPhoto(photo.id, eventId, photo.file_path);
                          setPhotos((prev) => prev.filter((p) => p.id !== photo.id));
                        });
                      }}
                    >
                      Ta bort
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
