import { notFound } from "next/navigation";
import { createClient, getUser } from "@/lib/supabase/server";
import { participantNameMap, signedUrlMap } from "@/lib/event-data";
import { EventSubnav } from "@/components/events/event-subnav";
import { ShoppingList } from "@/components/events/shopping-list";

export default async function ShoppingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const user = await getUser();

  const [{ data: event }, { data: items }, { data: receipts }, { data: participants }] =
    await Promise.all([
      supabase.from("events").select("title").eq("id", id).single(),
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
      supabase
        .from("event_participants")
        .select("user_id, display_name, email")
        .eq("event_id", id),
    ]);

  if (!event) notFound();

  const receiptRows = receipts || [];
  const [profileMap, initialReceiptUrls] = await Promise.all([
    Promise.resolve(participantNameMap(participants)),
    signedUrlMap(supabase, "receipts", receiptRows),
  ]);

  return (
    <EventSubnav eventId={id} title={event.title} active="/shopping">
      <ShoppingList
        eventId={id}
        initialItems={items || []}
        initialReceipts={receiptRows}
        initialReceiptUrls={initialReceiptUrls}
        profiles={profileMap}
        currentUserId={user!.id}
      />
    </EventSubnav>
  );
}
