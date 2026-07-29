import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { EventSubnav } from "@/components/events/event-subnav";
import { ChatPanel } from "@/components/events/chat-panel";

export default async function ChatPage({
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

  const [{ data: messages }, { data: profiles }] = await Promise.all([
    supabase
      .from("chat_messages")
      .select("*")
      .eq("event_id", id)
      .order("created_at")
      .limit(200),
    supabase.from("profiles").select("id, display_name, email"),
  ]);

  const profileMap = Object.fromEntries(
    (profiles || []).map((p) => [p.id, p.display_name || p.email]),
  );

  return (
    <EventSubnav eventId={id} title={event.title} active="/chat">
      <ChatPanel
        eventId={id}
        initialMessages={messages || []}
        profiles={profileMap}
        currentUserId={user!.id}
      />
    </EventSubnav>
  );
}
