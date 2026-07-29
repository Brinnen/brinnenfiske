import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

type EventRef = { title: string; start_date: string; status: string };
type AnswerRow = {
  user_id: string;
  answer_text: string | null;
  answer_number: number | null;
};
type QuestionRow = {
  id: string;
  question_text: string;
  question_type: string;
  event_id: string;
  events: EventRef | EventRef[] | null;
  quiz_answers: AnswerRow[] | null;
};

function yearOf(startDate: string) {
  return Number(startDate.slice(0, 4));
}

function topText(answers: AnswerRow[]) {
  const counts = new Map<string, number>();
  for (const a of answers) {
    const key = (a.answer_text || "").trim();
    if (!key) continue;
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([name, count]) => ({ name, count }));
}

function numberStats(answers: AnswerRow[]) {
  const nums = answers
    .map((a) => a.answer_number)
    .filter((n): n is number => typeof n === "number" && !Number.isNaN(n));
  if (!nums.length) return null;
  const sum = nums.reduce((a, b) => a + b, 0);
  return {
    count: nums.length,
    avg: sum / nums.length,
    min: Math.min(...nums),
    max: Math.max(...nums),
  };
}

export default async function StatsPage() {
  const supabase = await createClient();

  const [
    { data: events },
    { data: questions },
    photosRes,
    diaryRes,
    { data: profiles },
  ] = await Promise.all([
    supabase
      .from("events")
      .select("id, title, start_date, status, location")
      .order("start_date", { ascending: false }),
    supabase
      .from("quiz_questions")
      .select(
        "id, question_text, question_type, event_id, sort_order, events(title, start_date, status), quiz_answers(user_id, answer_text, answer_number)",
      )
      .order("sort_order"),
    supabase.from("event_photos").select("*", { count: "exact", head: true }),
    supabase.from("diary_posts").select("*", { count: "exact", head: true }),
    supabase.from("profiles").select("id, display_name, email").eq("status", "approved"),
  ]);

  const profileMap = Object.fromEntries(
    (profiles || []).map((p) => [p.id, p.display_name || p.email]),
  );

  const eventList = events || [];
  const byYear = new Map<number, typeof eventList>();
  for (const event of eventList) {
    const y = yearOf(event.start_date);
    const list = byYear.get(y) || [];
    list.push(event);
    byYear.set(y, list);
  }
  const years = [...byYear.keys()].sort((a, b) => b - a);

  const questionRows = (questions || []) as unknown as QuestionRow[];
  const questionsByYear = new Map<number, QuestionRow[]>();
  for (const q of questionRows) {
    const event = Array.isArray(q.events) ? q.events[0] : q.events;
    if (!event) continue;
    const y = yearOf(event.start_date);
    const list = questionsByYear.get(y) || [];
    list.push(q);
    questionsByYear.set(y, list);
  }

  const answerCount = questionRows.reduce((n, q) => n + (q.quiz_answers?.length || 0), 0);
  const classicKeys = ["störst fisk", "första fisken", "största fisken (cm)", "yatzy"];

  return (
    <div>
      <h1 className="font-display text-4xl text-brand-deep">Statistik</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Överblick över resor, quiz-tips och hur släkten tippat genom åren.
      </p>

      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Evenemang" value={eventList.length} />
        <StatCard label="År i arkivet" value={years.length} />
        <StatCard label="Bilder" value={photosRes.count || 0} />
        <StatCard label="Dagboksinlägg" value={diaryRes.count || 0} />
        <StatCard label="Godkända medlemmar" value={(profiles || []).length} />
        <StatCard label="Quiz-svar" value={answerCount} />
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl text-brand-deep">Per år</h2>
        <div className="mt-5 space-y-6">
          {years.map((year) => {
            const yearEvents = byYear.get(year) || [];
            const yearQuestions = questionsByYear.get(year) || [];
            return (
              <article key={year} className="surface rounded-3xl p-6">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <h3 className="font-display text-3xl text-brand-deep">{year}</h3>
                  <p className="text-sm text-muted">
                    {yearEvents.length} evenemang · {yearQuestions.length} quizfrågor ·{" "}
                    {yearQuestions.reduce((n, q) => n + (q.quiz_answers?.length || 0), 0)} svar
                  </p>
                </div>

                <ul className="mt-4 flex flex-wrap gap-2">
                  {yearEvents.map((event) => (
                    <li key={event.id}>
                      <Link
                        href={`/events/${event.id}`}
                        className="rounded-full bg-brand-soft px-3 py-1.5 text-sm font-semibold text-brand-deep"
                      >
                        {event.title}
                      </Link>
                    </li>
                  ))}
                </ul>

                {yearQuestions.length === 0 ? (
                  <p className="mt-5 text-sm text-muted">Inga quizfrågor detta år.</p>
                ) : (
                  <ul className="mt-6 space-y-4">
                    {yearQuestions.map((q) => {
                      const event = Array.isArray(q.events) ? q.events[0] : q.events;
                      const answers = q.quiz_answers || [];
                      const tops = topText(answers);
                      const nums = numberStats(answers);
                      return (
                        <li key={q.id} className="rounded-2xl bg-background px-4 py-4">
                          <p className="font-medium text-brand-deep">{q.question_text}</p>
                          <p className="mt-1 text-xs text-muted">{event?.title}</p>
                          {answers.length === 0 ? (
                            <p className="mt-2 text-sm text-muted">Inga tips ännu.</p>
                          ) : q.question_type === "number" && nums ? (
                            <p className="mt-2 text-sm">
                              {nums.count} tips · snitt {nums.avg.toFixed(1)} · lägst {nums.min} ·
                              högst {nums.max}
                            </p>
                          ) : tops.length > 0 ? (
                            <ul className="mt-2 space-y-1 text-sm">
                              {tops.map((t) => (
                                <li key={t.name}>
                                  <span className="font-medium">{t.name}</span>
                                  <span className="text-muted"> · {t.count} tipp</span>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <ul className="mt-2 space-y-1 text-sm text-muted">
                              {answers.map((a, i) => (
                                <li key={`${q.id}-${i}`}>
                                  {profileMap[a.user_id] || "Okänd"}:{" "}
                                  {a.answer_text || a.answer_number || "—"}
                                </li>
                              ))}
                            </ul>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </article>
            );
          })}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl text-brand-deep">Klassiker över tid</h2>
        <p className="mt-2 text-sm text-muted">
          Samlade tips på återkommande frågor (när de finns i flera evenemang).
        </p>
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {classicKeys.map((key) => {
            const matches = questionRows.filter((q) =>
              q.question_text.toLowerCase().includes(key),
            );
            if (!matches.length) return null;
            const allAnswers = matches.flatMap((q) => q.quiz_answers || []);
            const tops = topText(allAnswers);
            const nums = numberStats(allAnswers);
            const title =
              matches.find((m) => m.question_text.toLowerCase().includes(key))?.question_text ||
              key;
            return (
              <article key={key} className="surface rounded-3xl p-6">
                <h3 className="font-display text-xl text-brand-deep">{title}</h3>
                <p className="mt-1 text-xs text-muted">
                  {matches.length} frågor · {allAnswers.length} svar totalt
                </p>
                {allAnswers.length === 0 ? (
                  <p className="mt-3 text-sm text-muted">Inga svar än — tippa i årets quiz!</p>
                ) : nums ? (
                  <p className="mt-3 text-sm">
                    Snitt {nums.avg.toFixed(1)} · spann {nums.min}–{nums.max}
                  </p>
                ) : (
                  <ul className="mt-3 space-y-1 text-sm">
                    {tops.map((t) => (
                      <li key={t.name}>
                        <span className="font-medium">{t.name}</span>
                        <span className="text-muted"> · {t.count}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="surface rounded-3xl p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 font-display text-3xl text-brand-deep">{value}</p>
    </div>
  );
}
