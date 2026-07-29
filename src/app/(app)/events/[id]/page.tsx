import Link from "next/link";
import { notFound } from "next/navigation";
import { format, parseISO } from "date-fns";
import { sv } from "date-fns/locale";
import { createClient } from "@/lib/supabase/server";
import { InviteForm } from "@/components/events/invite-form";
import { StatusControls } from "@/components/events/status-controls";
import { JoinEventButton } from "@/components/events/join-and-camera";

const tabs = [
  { href: "", label: "Översikt" },
  { href: "/shopping", label: "Inköpslista" },
  { href: "/photos", label: "Bilder" },
  { href: "/quiz", label: "Quiz" },
  { href: "/chat", label: "Chatt" },
  { href: "/diary", label: "Dagbok" },
];

export default async function EventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: event } = await supabase.from("events").select("*").eq("id", id).single();
  if (!event) notFound();

  const { data: participants } = await supabase
    .from("event_participants")
    .select("*")
    .eq("event_id", id)
    .order("invited_at");

  const isMember = participants?.some((p) => p.user_id === user?.id);
  const isOwner = participants?.some((p) => p.user_id === user?.id && p.role === "owner");

  return (
    <div>
      <Link href="/dashboard" className="text-sm font-medium text-muted hover:text-brand">
        ← Alla evenemang
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl text-brand-deep">{event.title}</h1>
          <p className="mt-2 text-muted">
            {format(parseISO(event.start_date), "d MMMM yyyy", { locale: sv })}
            {event.end_date
              ? ` – ${format(parseISO(event.end_date), "d MMMM yyyy", { locale: sv })}`
              : ""}
            {event.location ? ` · ${event.location}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {!isMember && <JoinEventButton eventId={id} />}
          {isOwner && <StatusControls eventId={id} status={event.status} />}
        </div>
      </div>

      {!isMember && (
        <p className="mt-4 rounded-2xl bg-brand-soft px-4 py-3 text-sm text-brand-deep">
          Du är inte med ännu. Gå med för att använda inköpslista, bilder, quiz, chatt och dagbok.
        </p>
      )}

      {isMember && (
        <nav className="mt-8 flex gap-1 overflow-x-auto border-b border-border pb-px">
          {tabs.map((tab) => (
            <Link
              key={tab.href}
              href={`/events/${id}${tab.href}`}
              className="nav-link whitespace-nowrap px-4 py-3"
              data-active={tab.href === "" ? "true" : "false"}
            >
              {tab.label}
            </Link>
          ))}
        </nav>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="surface rounded-3xl p-6">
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

        <section className="surface rounded-3xl p-6">
          <h2 className="font-display text-2xl text-brand-deep">Deltagare</h2>
          <ul className="mt-4 space-y-3">
            {(participants || []).map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 text-sm">
                <div>
                  <p className="font-medium">{p.display_name || p.email}</p>
                  <p className="text-muted">{p.email}</p>
                </div>
                <span className="rounded-full bg-background px-2.5 py-1 text-xs text-muted">
                  {p.user_id ? "Med" : "Inbjuden"}
                  {p.role === "owner" ? " · ägare" : ""}
                </span>
              </li>
            ))}
          </ul>
          {isOwner && (
            <div className="mt-6 border-t border-border pt-5">
              <InviteForm eventId={id} />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
