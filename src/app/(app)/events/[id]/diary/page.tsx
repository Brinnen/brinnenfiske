import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { participantNameMap } from "@/lib/event-data";
import { EventSubnav } from "@/components/events/event-subnav";
import { DiaryPanel } from "@/components/events/diary-panel";

export default async function DiaryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: event }, { data: posts }, { data: participants }] = await Promise.all([
    supabase.from("events").select("title").eq("id", id).single(),
    supabase
      .from("diary_posts")
      .select("*")
      .eq("event_id", id)
      .order("created_at", { ascending: false }),
    supabase
      .from("event_participants")
      .select("user_id, display_name, email")
      .eq("event_id", id),
  ]);

  if (!event) notFound();

  return (
    <EventSubnav eventId={id} title={event.title} active="/diary">
      <DiaryPanel
        eventId={id}
        posts={posts || []}
        profiles={participantNameMap(participants)}
      />
    </EventSubnav>
  );
}
