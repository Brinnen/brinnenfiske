"use client";

import { useState, useTransition } from "react";
import { createDiaryPost } from "@/app/actions";
import type { DiaryPost } from "@/types/database";

export function DiaryPanel({
  eventId,
  posts,
  profiles,
}: {
  eventId: string;
  posts: DiaryPost[];
  profiles: Record<string, string>;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
      <section className="surface h-fit rounded-3xl p-6">
        <h2 className="font-display text-2xl text-brand-deep">Nytt inlägg</h2>
        <p className="mt-2 text-sm text-muted">Skriv ner vad som hände — sparas efter resan.</p>
        <form
          className="mt-5 space-y-3"
          action={(formData) => {
            startTransition(async () => {
              const result = await createDiaryPost(eventId, formData);
              if (result?.error) setError(result.error);
            });
          }}
        >
          <input className="input" name="title" placeholder="Rubrik (valfritt)" />
          <textarea
            className="input min-h-36"
            name="content"
            required
            placeholder="Idag fick farfar en öring…"
          />
          {error && <p className="text-sm text-danger">{error}</p>}
          <button className="btn btn-primary w-full" type="submit" disabled={pending}>
            {pending ? "Sparar…" : "Publicera"}
          </button>
        </form>
      </section>

      <section className="space-y-4">
        {posts.length === 0 && (
          <div className="surface rounded-3xl p-8 text-center text-muted">
            Dagboken är tom. Första inlägget väntar.
          </div>
        )}
        {posts.map((post) => (
          <article key={post.id} className="surface rounded-3xl p-6">
            {post.title && (
              <h3 className="font-display text-2xl text-brand-deep">{post.title}</h3>
            )}
            <p className="mt-1 text-sm text-muted">
              {profiles[post.user_id] || "Okänd"} ·{" "}
              {new Date(post.created_at).toLocaleString("sv-SE")}
            </p>
            <p className="mt-4 whitespace-pre-wrap leading-relaxed">{post.content}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
