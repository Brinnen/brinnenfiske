import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { EventSubnav } from "@/components/events/event-subnav";
import { PhotoGallery } from "@/components/events/photo-gallery";

export default async function PhotosPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: event } = await supabase.from("events").select("title").eq("id", id).single();
  if (!event) notFound();

  const { data: membership } = await supabase
    .from("event_participants")
    .select("id")
    .eq("event_id", id)
    .eq("user_id", user!.id)
    .maybeSingle();

  if (!membership) redirect(`/events/${id}`);

  const [{ data: photos }, { data: profiles }] = await Promise.all([
    supabase
      .from("event_photos")
      .select("*")
      .eq("event_id", id)
      .order("created_at", { ascending: false }),
    supabase.from("profiles").select("id, display_name, email"),
  ]);

  const profileMap = Object.fromEntries(
    (profiles || []).map((p) => [p.id, p.display_name || p.email]),
  );

  return (
    <EventSubnav eventId={id} title={event.title} active="/photos">
      <PhotoGallery
        eventId={id}
        initialPhotos={photos || []}
        profiles={profileMap}
        currentUserId={user!.id}
      />
    </EventSubnav>
  );
}
