"use client";

import { FormEvent, useEffect, useRef, useState, useTransition } from "react";
import { createClient } from "@/lib/supabase/client";
import { sendChatMessage } from "@/app/actions";
import type { ChatMessage } from "@/types/database";

type Message = ChatMessage & { author?: string };

export function ChatPanel({
  eventId,
  initialMessages,
  profiles,
  currentUserId,
}: {
  eventId: string;
  initialMessages: ChatMessage[];
  profiles: Record<string, string>;
  currentUserId: string;
}) {
  const [messages, setMessages] = useState<Message[]>(
    initialMessages.map((m) => ({ ...m, author: profiles[m.user_id] })),
  );
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`chat:${eventId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "chat_messages",
          filter: `event_id=eq.${eventId}`,
        },
        (payload) => {
          const msg = payload.new as ChatMessage;
          setMessages((prev) => {
            if (prev.some((m) => m.id === msg.id)) return prev;
            return [...prev, { ...msg, author: profiles[msg.user_id] || "Okänd" }];
          });
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [eventId, profiles]);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await sendChatMessage(eventId, formData);
      if (result?.error) setError(result.error);
      else formRef.current?.reset();
    });
  }

  return (
    <section className="surface flex h-[70vh] flex-col rounded-3xl">
      <div className="border-b border-border px-6 py-4">
        <h2 className="font-display text-2xl text-brand-deep">Chatt</h2>
        <p className="text-sm text-muted">Live under resan — sparas för alltid efteråt.</p>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto px-6 py-4">
        {messages.map((m) => {
          const mine = m.user_id === currentUserId;
          return (
            <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
                  mine ? "bg-brand text-white" : "bg-background"
                }`}
              >
                {!mine && (
                  <p className={`mb-1 text-xs font-semibold ${mine ? "text-white/80" : "text-muted"}`}>
                    {m.author || "Okänd"}
                  </p>
                )}
                <p className="whitespace-pre-wrap">{m.content}</p>
                <p className={`mt-1 text-[11px] ${mine ? "text-white/70" : "text-muted"}`}>
                  {new Date(m.created_at).toLocaleString("sv-SE")}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <form ref={formRef} onSubmit={onSubmit} className="flex gap-3 border-t border-border p-4">
        <input className="input" name="content" placeholder="Skriv ett meddelande…" required />
        <button className="btn btn-primary shrink-0" type="submit" disabled={pending}>
          Skicka
        </button>
      </form>
      {error && <p className="px-4 pb-3 text-sm text-danger">{error}</p>}
    </section>
  );
}
