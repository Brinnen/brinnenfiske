import Link from "next/link";
import { notFound } from "next/navigation";
import { format, parseISO } from "date-fns";
import { sv } from "date-fns/locale";
import { createClient, getUser } from "@/lib/supabase/server";
import { InviteForm } from "@/components/events/invite-form";
import { StatusControls } from "@/components/events/status-controls";
import { JoinEventButton } from "@/components/events/join-event-button";
import { EventTabs } from "@/components/events/event-tabs";

export default async function EventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const user = await getUser();

  const [{ data: event }, { data: participants }, { data: members }, { data: profile }] =
    await Promise.all([
      supabase
        .from("events")
        .select("id, title, description, location, start_date, end_date, status")
        .eq("id", id)
        .single(),
      supabase
        .from("event_participants")
        .select("id, email, display_name, user_id, role, invited_at, joined_at")
        .eq("event_id", id)
        .order("invited_at"),
      supabase
        .from("profiles")
        .select("id, email, display_name")
        .eq("status", "approved")
        .order("display_name"),
      supabase.from("profiles").select("role").eq("id", user!.id).single(),
    ]);
  if (!event) notFound();

  const isMember = participants?.some((p) => p.user_id === user?.id);
  const isOwner = participants?.some((p) => p.user_id === user?.id && p.role === "owner");
  const isAdmin = profile?.role === "admin";
  const canInvite = isOwner || isAdmin;

  const participantUserIds = new Set(
    (participants || []).map((p) => p.user_id).filter(Boolean),
  );
  const participantEmails = new Set(
    (participants || []).map((p) => p.email.toLowerCase()),
  );
  const inviteableMembers = (members || []).filter(
    (m) => !participantUserIds.has(m.id) && !participantEmails.has(m.email.toLowerCase()),
  );

  return (
    <div className="min-w-0">
      <Link href="/dashboard" className="text-sm font-medium text-muted hover:text-brand">
        ← Alla evenemang
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="break-words font-display text-3xl text-brand-deep sm:text-4xl">
            {event.title}
          </h1>
          <p className="mt-2 text-sm text-muted sm:text-base">
            {format(parseISO(event.start_date), "d MMMM yyyy", { locale: sv })}
            {event.end_date
              ? ` – ${format(parseISO(event.end_date), "d MMMM yyyy", { locale: sv })}`
              : ""}
            {event.location ? ` · ${event.location}` : ""}
          </p>
        </div>
        <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
          {!isMember && <JoinEventButton eventId={id} />}
          {isOwner && <StatusControls eventId={id} status={event.status} />}
        </div>
      </div>

      {!isMember && (
        <p className="mt-4 rounded-2xl bg-brand-soft px-4 py-3 text-sm text-brand-deep">
          Du är inte med ännu. Gå med för att använda inköpslista, bilder, quiz, chatt och dagbok.
        </p>
      )}

      {isMember && <EventTabs eventId={id} active="" />}

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="surface rounded-3xl p-4 sm:p-6">
          <h2 className="font-display text-2xl text-brand-deep">Om evenemanget</h2>
          <p className="mt-3 whitespace-pre-wrap leading-relaxed text-foreground/90">
            {event.description || "Ingen beskrivning ännu."}
          </p>
          {event.status === "completed" && (
            <p className="mt-4 rounded-2xl bg-brand-soft px-4 py-3 text-sm text-brand-deep">
              Evenemanget är avslutat. Chatt, dagbok, quiz, bilder och inköpslista bevaras här.
            </p>
          )}
        </section>

        <section className="surface rounded-3xl p-4 sm:p-6">
          <h2 className="font-display text-2xl text-brand-deep">Deltagare</h2>
          <ul className="mt-4 space-y-3">
            {(participants || []).map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-medium">{p.display_name || p.email}</p>
                  <p className="truncate text-muted">{p.email}</p>
                </div>
                <span className="shrink-0 rounded-full bg-background px-2.5 py-1 text-xs text-muted">
                  {p.user_id ? "Med" : "Inbjuden"}
                  {p.role === "owner" ? " · ägare" : ""}
                </span>
              </li>
            ))}
          </ul>
          {canInvite && (
            <div className="mt-6 border-t border-border pt-5">
              <InviteForm eventId={id} members={inviteableMembers} />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
