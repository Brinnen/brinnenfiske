import Link from "next/link";
import { format, parseISO } from "date-fns";
import { sv } from "date-fns/locale";
import { createClient, getUser } from "@/lib/supabase/server";

const statusLabel: Record<string, string> = {
  upcoming: "Kommande",
  active: "Pågående",
  completed: "Avslutad",
};

export default async function DashboardPage() {
  const supabase = await createClient();
  const user = await getUser();

  const [{ data: allEvents }, { data: memberships }] = await Promise.all([
    supabase
      .from("events")
      .select("id, title, status, start_date, end_date, location")
      .order("start_date", { ascending: false }),
    supabase
      .from("event_participants")
      .select("event_id, role")
      .eq("user_id", user!.id),
  ]);

  const membershipMap = new Map(
    (memberships || []).map((m) => [m.event_id, m.role as string]),
  );

  const joined = (allEvents || []).filter((e) => membershipMap.has(e.id));
  const available = (allEvents || []).filter((e) => !membershipMap.has(e.id));

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-brand-deep sm:text-4xl">Evenemang</h1>
          <p className="mt-2 text-muted">
            Alla fiskeresor syns här — gå med i de du vill vara med på.
          </p>
        </div>
        <div className="mt-4 flex w-full flex-col gap-3 sm:mt-0 sm:w-auto sm:flex-row sm:flex-wrap">
          <Link href="/events/new" className="btn btn-primary w-full sm:w-auto">
            Nytt evenemang
          </Link>
          <Link href="/album" className="btn btn-secondary w-full sm:w-auto">
            Fotoalbum
          </Link>
          <Link href="/stats" className="btn btn-secondary w-full sm:w-auto">
            Statistik
          </Link>
        </div>
      </div>

      <section className="mt-10">
        <h2 className="font-display text-2xl text-brand-deep">Dina evenemang</h2>
        {joined.length === 0 ? (
          <p className="mt-4 text-muted">Du är inte med i något ännu.</p>
        ) : (
          <EventGrid events={joined} membershipMap={membershipMap} />
        )}
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl text-brand-deep">Öppna att gå med i</h2>
        {available.length === 0 ? (
          <p className="mt-4 text-muted">Inga fler evenemang just nu.</p>
        ) : (
          <EventGrid events={available} membershipMap={membershipMap} showJoinHint />
        )}
      </section>
    </div>
  );
}

function EventGrid({
  events,
  membershipMap,
  showJoinHint,
}: {
  events: Array<{
    id: string;
    title: string;
    status: string;
    start_date: string;
    end_date: string | null;
    location: string | null;
  }>;
  membershipMap: Map<string, string>;
  showJoinHint?: boolean;
}) {
  return (
    <ul className="mt-4 grid gap-4 sm:grid-cols-2">
      {events.map((event) => (
        <li key={event.id}>
          <Link
            href={`/events/${event.id}`}
            className="surface block rounded-3xl p-6 transition hover:-translate-y-0.5"
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-display text-2xl text-brand-deep">{event.title}</h3>
              <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-deep">
                {showJoinHint
                  ? "Öppen"
                  : statusLabel[event.status] || event.status}
              </span>
            </div>
            <p className="mt-3 text-sm text-muted">
              {format(parseISO(event.start_date), "d MMMM yyyy", { locale: sv })}
              {event.end_date
                ? ` – ${format(parseISO(event.end_date), "d MMMM yyyy", { locale: sv })}`
                : ""}
            </p>
            {event.location && <p className="mt-1 text-sm text-muted">{event.location}</p>}
            {showJoinHint ? (
              <p className="mt-3 text-sm font-semibold text-brand">Öppna och gå med →</p>
            ) : membershipMap.get(event.id) === "owner" ? (
              <p className="mt-3 text-xs text-muted">Du är ägare</p>
            ) : null}
          </Link>
        </li>
      ))}
    </ul>
  );
}
