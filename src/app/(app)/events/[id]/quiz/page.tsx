import { notFound } from "next/navigation";
import { createClient, getUser } from "@/lib/supabase/server";
import { participantNameMap } from "@/lib/event-data";
import { EventSubnav } from "@/components/events/event-subnav";
import { QuizPanel } from "@/components/events/quiz-panel";

export default async function QuizPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const user = await getUser();

  const [{ data: event }, { data: questions }, { data: participants }, { data: profile }] =
    await Promise.all([
      supabase.from("events").select("title").eq("id", id).single(),
      supabase
        .from("quiz_questions")
        .select("*")
        .eq("event_id", id)
        .order("sort_order"),
      supabase.from("event_participants").select("*").eq("event_id", id),
      supabase.from("profiles").select("role").eq("id", user!.id).single(),
    ]);

  if (!event) notFound();

  const questionIds = (questions || []).map((q) => q.id);
  const { data: answers } =
    questionIds.length > 0
      ? await supabase.from("quiz_answers").select("*").in("question_id", questionIds)
      : { data: [] };

  return (
    <EventSubnav eventId={id} title={event.title} active="/quiz">
      <QuizPanel
        eventId={id}
        questions={questions || []}
        answers={answers || []}
        participants={participants || []}
        currentUserId={user!.id}
        profiles={participantNameMap(participants)}
        isAdmin={profile?.role === "admin"}
      />
    </EventSubnav>
  );
}
