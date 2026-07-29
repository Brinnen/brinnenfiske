import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { EventSubnav } from "@/components/events/event-subnav";
import { ShoppingList } from "@/components/events/shopping-list";

export default async function ShoppingPage({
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

  const [{ data: items }, { data: receipts }, { data: profiles }] = await Promise.all([
    supabase
      .from("shopping_items")
      .select("*")
      .eq("event_id", id)
      .order("created_at"),
    supabase
      .from("receipts")
      .select("*")
      .eq("event_id", id)
      .order("created_at", { ascending: false }),
    supabase.from("profiles").select("id, display_name, email"),
  ]);

  const profileMap = Object.fromEntries(
    (profiles || []).map((p) => [p.id, p.display_name || p.email]),
  );

  return (
    <EventSubnav eventId={id} title={event.title} active="/shopping">
      <ShoppingList
        eventId={id}
        initialItems={items || []}
        initialReceipts={receipts || []}
        profiles={profileMap}
        currentUserId={user!.id}
      />
    </EventSubnav>
  );
}
