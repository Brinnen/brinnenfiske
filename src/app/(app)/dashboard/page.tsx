import Link from "next/link";
import { format, parseISO } from "date-fns";
import { sv } from "date-fns/locale";
import { createClient } from "@/lib/supabase/server";

const statusLabel: Record<string, string> = {
  upcoming: "Kommande",
  active: "Pågående",
  completed: "Avslutad",
};

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: memberships } = await supabase
    .from("event_participants")
    .select("event_id, role, events(*)")
    .or(`user_id.eq.${user!.id},email.ilike."${user!.email}"`);

  const events = (memberships || [])
    .map((m) => {
      const event = Array.isArray(m.events) ? m.events[0] : m.events;
      return event
        ? { ...event, role: m.role as string }
        : null;
    })
    .filter(Boolean)
    .sort((a, b) => String(b!.start_date).localeCompare(String(a!.start_date)));

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl text-brand-deep">Dina evenemang</h1>
          <p className="mt-2 text-muted">Fiskeresor och andra äventyr med släkten.</p>
        </div>
        <Link href="/events/new" className="btn btn-primary">
          Nytt evenemang
        </Link>
      </div>

      {events.length === 0 ? (
        <div className="surface mt-10 rounded-3xl p-10 text-center">
          <p className="font-display text-2xl text-brand-deep">Inga evenemang ännu</p>
          <p className="mt-2 text-muted">Skapa den första fiskeresan eller vänta på en inbjudan.</p>
          <Link href="/events/new" className="btn btn-primary mt-6">
            Skapa evenemang
          </Link>
        </div>
      ) : (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {events.map((event) => (
            <li key={event!.id}>
              <Link
                href={`/events/${event!.id}`}
                className="surface block rounded-3xl p-6 transition hover:-translate-y-0.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-display text-2xl text-brand-deep">{event!.title}</h2>
                  <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-deep">
                    {statusLabel[event!.status] || event!.status}
                  </span>
                </div>
                <p className="mt-3 text-sm text-muted">
                  {format(parseISO(event!.start_date), "d MMMM yyyy", { locale: sv })}
                  {event!.end_date
                    ? ` – ${format(parseISO(event!.end_date), "d MMMM yyyy", { locale: sv })}`
                    : ""}
                </p>
                {event!.location && (
                  <p className="mt-1 text-sm text-muted">{event!.location}</p>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
