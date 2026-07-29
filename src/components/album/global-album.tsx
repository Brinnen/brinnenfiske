"use client";

import { useMemo, useState } from "react";

export type AlbumPhoto = {
  id: string;
  url: string;
  caption: string | null;
  created_at: string;
  uploader: string;
  eventId: string;
  eventTitle: string;
  eventYear: number;
  location: string | null;
};

export function GlobalAlbum({
  photos,
  emptyMessage = "Inga bilder uppladdade ännu. När någon fotar under en resa dyker de upp här.",
  hideUploader = false,
}: {
  photos: AlbumPhoto[];
  emptyMessage?: string;
  hideUploader?: boolean;
}) {
  const [year, setYear] = useState<string>("all");
  const [active, setActive] = useState<AlbumPhoto | null>(null);

  const years = useMemo(() => {
    const set = new Set(photos.map((p) => p.eventYear));
    return Array.from(set).sort((a, b) => b - a);
  }, [photos]);

  const filtered = year === "all" ? photos : photos.filter((p) => String(p.eventYear) === year);

  if (photos.length === 0) {
    return (
      <div className="surface rounded-3xl p-10 text-center text-muted">{emptyMessage}</div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={`rounded-full px-4 py-2 text-sm font-semibold ${
            year === "all" ? "bg-brand text-white" : "bg-brand-soft text-brand-deep"
          }`}
          onClick={() => setYear("all")}
        >
          Alla ({photos.length})
        </button>
        {years.map((y) => {
          const count = photos.filter((p) => p.eventYear === y).length;
          return (
            <button
              key={y}
              type="button"
              className={`rounded-full px-4 py-2 text-sm font-semibold ${
                year === String(y) ? "bg-brand text-white" : "bg-brand-soft text-brand-deep"
              }`}
              onClick={() => setYear(String(y))}
            >
              {y} ({count})
            </button>
          );
        })}
      </div>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((photo) => (
          <li key={photo.id}>
            <button
              type="button"
              className="surface group w-full overflow-hidden rounded-3xl text-left"
              onClick={() => setActive(photo)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.url}
                alt={photo.caption || photo.eventTitle}
                className="aspect-[4/3] w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                loading="lazy"
                decoding="async"
              />
              <div className="space-y-1 p-4">
                <p className="font-medium text-brand-deep">{photo.eventTitle}</p>
                <p className="text-xs text-muted">
                  {hideUploader
                    ? photo.caption || new Date(photo.created_at).toLocaleDateString("sv-SE")
                    : `${photo.uploader}${photo.caption ? ` · ${photo.caption}` : ""}`}
                </p>
              </div>
            </button>
          </li>
        ))}
      </ul>

      {filtered.length === 0 && (
        <p className="mt-8 text-center text-muted">Inga bilder för valt år.</p>
      )}

      {active && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-deep/80 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setActive(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-4xl overflow-auto rounded-3xl bg-white"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={active.url}
              alt={active.caption || active.eventTitle}
              className="max-h-[70vh] w-full object-contain bg-brand-deep"
            />
            <div className="space-y-2 p-5">
              <p className="font-display text-2xl text-brand-deep">{active.eventTitle}</p>
              {active.caption && <p>{active.caption}</p>}
              <p className="text-sm text-muted">
                {hideUploader ? "" : `${active.uploader} · `}
                {new Date(active.created_at).toLocaleString("sv-SE")}
                {active.location ? ` · ${active.location}` : ""}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <a href={`/events/${active.eventId}/photos`} className="btn btn-secondary">
                  Till evenemanget
                </a>
                <button type="button" className="btn btn-ghost" onClick={() => setActive(null)}>
                  Stäng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
