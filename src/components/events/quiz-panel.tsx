"use client";

import { useState, useTransition } from "react";
import { addQuizQuestion, saveQuizAnswer } from "@/app/actions";
import type { EventParticipant, QuizAnswer, QuizQuestion } from "@/types/database";

export function QuizPanel({
  eventId,
  questions,
  answers,
  participants,
  currentUserId,
  profiles,
}: {
  eventId: string;
  questions: QuizQuestion[];
  answers: QuizAnswer[];
  participants: EventParticipant[];
  currentUserId: string;
  profiles: Record<string, string>;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <section className="space-y-4">
        {questions.length === 0 && (
          <div className="surface rounded-3xl p-8 text-center text-muted">
            Inga frågor ännu. Lägg till klassikerna till höger.
          </div>
        )}
        {questions.map((q) => {
          const myAnswer = answers.find(
            (a) => a.question_id === q.id && a.user_id === currentUserId,
          );
          const allAnswers = answers.filter((a) => a.question_id === q.id);

          return (
            <article key={q.id} className="surface rounded-3xl p-6">
              <h3 className="font-display text-xl text-brand-deep">{q.question_text}</h3>
              <form
                className="mt-4 flex flex-col gap-3 sm:flex-row"
                action={(formData) => {
                  startTransition(async () => {
                    const result = await saveQuizAnswer(q.id, eventId, formData);
                    if (result?.error) setError(result.error);
                  });
                }}
              >
                {q.question_type === "number" ? (
                  <input
                    className="input"
                    type="number"
                    step="any"
                    name="answer_number"
                    defaultValue={myAnswer?.answer_number ?? ""}
                    placeholder="Ditt tips"
                    required
                  />
                ) : q.question_type === "participant" ? (
                  <select
                    className="input"
                    name="answer_text"
                    defaultValue={myAnswer?.answer_text || ""}
                    required
                  >
                    <option value="" disabled>
                      Välj deltagare
                    </option>
                    {participants.map((p) => (
                      <option key={p.id} value={p.display_name || p.email}>
                        {p.display_name || p.email}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    className="input"
                    name="answer_text"
                    defaultValue={myAnswer?.answer_text || ""}
                    placeholder="Ditt svar"
                    required
                  />
                )}
                <button className="btn btn-primary shrink-0" type="submit" disabled={pending}>
                  Spara tips
                </button>
              </form>

              {allAnswers.length > 0 && (
                <ul className="mt-5 space-y-2 border-t border-border pt-4">
                  {allAnswers.map((a) => (
                    <li key={a.id} className="flex justify-between gap-3 text-sm">
                      <span className="text-muted">{profiles[a.user_id] || "Okänd"}</span>
                      <span className="font-medium">
                        {a.answer_number != null ? a.answer_number : a.answer_text}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          );
        })}
        {error && <p className="text-sm text-danger">{error}</p>}
      </section>

      <section className="surface h-fit rounded-3xl p-6">
        <h2 className="font-display text-2xl text-brand-deep">Ny fråga</h2>
        <form
          className="mt-4 space-y-3"
          action={(formData) => {
            startTransition(async () => {
              const result = await addQuizQuestion(eventId, formData);
              if (result?.error) setError(result.error);
            });
          }}
        >
          <input
            className="input"
            name="question_text"
            required
            placeholder='T.ex. "Vem får störst fisk?"'
          />
          <select className="input" name="question_type" defaultValue="participant">
            <option value="participant">Välj deltagare</option>
            <option value="number">Siffervärde</option>
            <option value="text">Fritext</option>
          </select>
          <button className="btn btn-secondary w-full" type="submit" disabled={pending}>
            Lägg till fråga
          </button>
        </form>
      </section>
    </div>
  );
}
