import { notFound } from "next/navigation";
import { createClient, getUser } from "@/lib/supabase/server";
import { participantNameMap } from "@/lib/event-data";
import { EventSubnav } from "@/components/events/event-subnav";
import { ChatPanel } from "@/components/events/chat-panel";

export default async function ChatPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const user = await getUser();

  const [{ data: event }, { data: messages }, { data: participants }] = await Promise.all([
    supabase.from("events").select("title").eq("id", id).single(),
    supabase
      .from("chat_messages")
      .select("*")
      .eq("event_id", id)
      .order("created_at")
      .limit(200),
    supabase
      .from("event_participants")
      .select("user_id, display_name, email")
      .eq("event_id", id),
  ]);

  if (!event) notFound();

  return (
    <EventSubnav eventId={id} title={event.title} active="/chat">
      <ChatPanel
        eventId={id}
        initialMessages={messages || []}
        profiles={participantNameMap(participants)}
        currentUserId={user!.id}
      />
    </EventSubnav>
  );
}
