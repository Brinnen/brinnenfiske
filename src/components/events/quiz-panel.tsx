"use client";

import { useState, useTransition } from "react";
import { addQuizQuestion, deleteQuizQuestion, saveQuizAnswer } from "@/app/actions";
import type { EventParticipant, QuizAnswer, QuizQuestion } from "@/types/database";
import { NumberSlider } from "@/components/events/number-slider";
import { sliderConfigForQuestion } from "@/lib/quiz-sliders";

export function QuizPanel({
  eventId,
  questions,
  answers,
  participants,
  currentUserId,
  profiles,
  isAdmin = false,
}: {
  eventId: string;
  questions: QuizQuestion[];
  answers: QuizAnswer[];
  participants: EventParticipant[];
  currentUserId: string;
  profiles: Record<string, string>;
  isAdmin?: boolean;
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
          const slider = q.question_type === "number" ? sliderConfigForQuestion(q.question_text) : null;

          return (
            <article key={q.id} className="surface rounded-3xl p-4 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-xl text-brand-deep">{q.question_text}</h3>
                {isAdmin && (
                  <button
                    type="button"
                    className="btn btn-ghost shrink-0 px-2 py-1 text-xs text-danger"
                    disabled={pending}
                    onClick={() => {
                      if (!confirm(`Ta bort frågan “${q.question_text}”?`)) return;
                      setError(null);
                      startTransition(async () => {
                        const result = await deleteQuizQuestion(q.id, eventId);
                        if (result?.error) setError(result.error);
                      });
                    }}
                  >
                    Ta bort
                  </button>
                )}
              </div>
              <form
                className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
                action={(formData) => {
                  startTransition(async () => {
                    const result = await saveQuizAnswer(q.id, eventId, formData);
                    if (result?.error) setError(result.error);
                  });
                }}
              >
                {q.question_type === "number" && slider ? (
                  <NumberSlider
                    min={slider.min}
                    max={slider.max}
                    step={slider.step}
                    unit={slider.unit}
                    decimals={slider.decimals}
                    defaultValue={myAnswer?.answer_number}
                  />
                ) : q.question_type === "number" ? (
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
                <button className="btn btn-primary w-full shrink-0 sm:w-auto" type="submit" disabled={pending}>
                  Spara tips
                </button>
              </form>

              {allAnswers.length > 0 && (
                <ul className="mt-5 space-y-2 border-t border-border pt-4">
                  {allAnswers.map((a) => (
                    <li key={a.id} className="flex justify-between gap-3 text-sm">
                      <span className="text-muted">{profiles[a.user_id] || "Okänd"}</span>
                      <span className="font-medium">
                        {formatAnswerDisplay(a, q.question_text, slider?.unit)}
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

      <section className="surface h-fit rounded-3xl p-4 sm:p-6">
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
            <option value="number">Siffervärde / slider</option>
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

function formatAnswerDisplay(
  answer: QuizAnswer,
  questionText: string,
  unit?: string,
) {
  if (answer.answer_number != null) {
    const slider = sliderConfigForQuestion(questionText);
    const step = slider?.step ?? 1;
    const formatted =
      step < 1 ? answer.answer_number.toFixed(1).replace(".", ",") : String(answer.answer_number);
    return unit ? `${formatted} ${unit}` : formatted;
  }
  return answer.answer_text;
}
