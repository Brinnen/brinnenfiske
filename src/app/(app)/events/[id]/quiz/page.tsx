import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { EventSubnav } from "@/components/events/event-subnav";
import { QuizPanel } from "@/components/events/quiz-panel";

export default async function QuizPage({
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

  const [{ data: questions }, { data: participants }, { data: profiles }] = await Promise.all([
    supabase
      .from("quiz_questions")
      .select("*")
      .eq("event_id", id)
      .order("sort_order"),
    supabase.from("event_participants").select("*").eq("event_id", id),
    supabase.from("profiles").select("id, display_name, email"),
  ]);

  const questionIds = (questions || []).map((q) => q.id);
  const { data: answers } =
    questionIds.length > 0
      ? await supabase.from("quiz_answers").select("*").in("question_id", questionIds)
      : { data: [] };

  const profileMap = Object.fromEntries(
    (profiles || []).map((p) => [p.id, p.display_name || p.email]),
  );

  return (
    <EventSubnav eventId={id} title={event.title} active="/quiz">
      <QuizPanel
        eventId={id}
        questions={questions || []}
        answers={answers || []}
        participants={participants || []}
        currentUserId={user!.id}
        profiles={profileMap}
      />
    </EventSubnav>
  );
}
