import { createClient } from "@/lib/supabase/server";
import { signedUrlMap } from "@/lib/event-data";
import { GlobalAlbum, type AlbumPhoto } from "@/components/album/global-album";

export default async function AlbumPage() {
  const supabase = await createClient();

  const [{ data: photos }, { data: profiles }] = await Promise.all([
    supabase
      .from("event_photos")
      .select(
        "id, file_path, caption, created_at, uploaded_by, event_id, events(title, start_date, location)",
      )
      .order("created_at", { ascending: false }),
    supabase.from("profiles").select("id, display_name, email").eq("status", "approved"),
  ]);

  const profileMap = Object.fromEntries(
    (profiles || []).map((p) => [p.id, p.display_name || p.email]),
  );

  const rows = photos || [];
  const urls = await signedUrlMap(supabase, "event-photos", rows);

  const albumPhotos: AlbumPhoto[] = rows
    .map((photo) => {
      const event = Array.isArray(photo.events) ? photo.events[0] : photo.events;
      if (!event || !urls[photo.id]) return null;
      const start = event.start_date as string;
      return {
        id: photo.id,
        url: urls[photo.id],
        caption: photo.caption,
        created_at: photo.created_at,
        uploader: profileMap[photo.uploaded_by] || "Okänd",
        eventId: photo.event_id,
        eventTitle: event.title as string,
        eventYear: Number(start.slice(0, 4)),
        location: (event.location as string | null) || null,
      } satisfies AlbumPhoto;
    })
    .filter((p): p is AlbumPhoto => Boolean(p));

  return (
    <div>
      <h1 className="font-display text-4xl text-brand-deep">Fotoalbum</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Alla bilder från fiskeresorna — samlade på ett ställe.
      </p>
      <div className="mt-8">
        <GlobalAlbum photos={albumPhotos} />
      </div>
    </div>
  );
}
