import { createClient, getUser } from "@/lib/supabase/server";
import { signedUrlMap } from "@/lib/event-data";
import { GlobalAlbum, type AlbumPhoto } from "@/components/album/global-album";
import { ChangePasswordForm } from "@/components/profile/change-password-form";

export default async function ProfilePage() {
  const supabase = await createClient();
  const user = await getUser();

  const [{ data: profile }, { data: photos }] = await Promise.all([
    supabase
      .from("profiles")
      .select("display_name, email")
      .eq("id", user!.id)
      .single(),
    supabase
      .from("event_photos")
      .select(
        "id, file_path, caption, created_at, uploaded_by, event_id, events(title, start_date, location)",
      )
      .eq("uploaded_by", user!.id)
      .order("created_at", { ascending: false }),
  ]);

  const rows = photos || [];
  const urls = await signedUrlMap(supabase, "event-photos", rows);
  const displayName = profile?.display_name || profile?.email || "Profil";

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
        uploader: displayName,
        eventId: photo.event_id,
        eventTitle: event.title as string,
        eventYear: Number(start.slice(0, 4)),
        location: (event.location as string | null) || null,
      } satisfies AlbumPhoto;
    })
    .filter((p): p is AlbumPhoto => Boolean(p));

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-display text-4xl text-brand-deep">{displayName}</h1>
        <p className="mt-2 text-muted">{profile?.email}</p>
      </div>

      <section className="surface max-w-md rounded-3xl p-4 sm:p-6">
        <h2 className="font-display text-2xl text-brand-deep">Byt lösenord</h2>
        <p className="mt-2 text-sm text-muted">
          Valfritt — fyll i bara om du vill byta lösenord.
        </p>
        <div className="mt-5">
          <ChangePasswordForm />
        </div>
      </section>

      <section>
        <h2 className="font-display text-3xl text-brand-deep">Mina bilder</h2>
        <p className="mt-2 max-w-2xl text-muted">
          Ditt personliga album — alla bilder du har laddat upp.
        </p>
        <div className="mt-6">
          <GlobalAlbum
            photos={albumPhotos}
            emptyMessage="Du har inte laddat upp några bilder ännu. Gå till ett evenemang och lägg till foton."
            hideUploader
          />
        </div>
      </section>
    </div>
  );
}
