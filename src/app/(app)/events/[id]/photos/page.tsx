import { notFound, redirect } from "next/navigation";
import { createClient, getUser } from "@/lib/supabase/server";
import { participantNameMap, signedUrlMap } from "@/lib/event-data";
import { EventSubnav } from "@/components/events/event-subnav";
import { PhotoGallery } from "@/components/events/photo-gallery";

export default async function PhotosPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const user = await getUser();

  const [{ data: event }, { data: membership }, { data: photos }, { data: participants }] =
    await Promise.all([
      supabase.from("events").select("title").eq("id", id).single(),
      supabase
        .from("event_participants")
        .select("id")
        .eq("event_id", id)
        .eq("user_id", user!.id)
        .maybeSingle(),
      supabase
        .from("event_photos")
        .select("id, event_id, uploaded_by, file_path, mime_type, caption, created_at")
        .eq("event_id", id)
        .order("created_at", { ascending: false }),
      supabase
        .from("event_participants")
        .select("user_id, display_name, email")
        .eq("event_id", id),
    ]);

  if (!event) notFound();
  if (!membership) redirect(`/events/${id}`);

  const photoRows = photos || [];
  const [profileMap, initialUrls] = await Promise.all([
    Promise.resolve(participantNameMap(participants)),
    signedUrlMap(supabase, "event-photos", photoRows),
  ]);

  return (
    <EventSubnav eventId={id} title={event.title} active="/photos">
      <PhotoGallery
        eventId={id}
        initialPhotos={photoRows}
        initialUrls={initialUrls}
        profiles={profileMap}
        currentUserId={user!.id}
      />
    </EventSubnav>
  );
}
