"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { createEvent } from "@/app/actions";

export default function NewEventPage() {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/dashboard" className="text-sm font-medium text-muted hover:text-brand">
        ← Tillbaka
      </Link>
      <h1 className="mt-4 font-display text-4xl text-brand-deep">Nytt evenemang</h1>
      <p className="mt-2 text-muted">T.ex. en fiskeresa — datum, info och inbjudningar.</p>

      <form
        className="surface mt-8 space-y-5 rounded-3xl p-6 sm:p-8"
        action={(formData) => {
          startTransition(async () => {
            const result = await createEvent(formData);
            if (result?.error) setError(result.error);
          });
        }}
      >
        <label className="block space-y-1.5">
          <span className="text-sm font-medium">Titel</span>
          <input className="input" name="title" required placeholder="Fiskeresa Lofoten 2026" />
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm font-medium">Beskrivning</span>
          <textarea className="input min-h-28" name="description" placeholder="Info till alla…" />
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm font-medium">Plats</span>
          <input className="input" name="location" placeholder="Bryggan / ort" />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">Startdatum</span>
            <input className="input" type="date" name="start_date" required />
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">Slutdatum</span>
            <input className="input" type="date" name="end_date" />
          </label>
        </div>
        <label className="block space-y-1.5">
          <span className="text-sm font-medium">Bjud in via e-post</span>
          <textarea
            className="input min-h-24"
            name="invite_emails"
            placeholder="en@epost.se, två@epost.se"
          />
          <span className="text-xs text-muted">
            Separera med komma. När de skapar konto med samma e-post kopplas de automatiskt.
          </span>
        </label>
        {error && <p className="text-sm text-danger">{error}</p>}
        <button className="btn btn-primary" type="submit" disabled={pending}>
          {pending ? "Skapar…" : "Skapa evenemang"}
        </button>
      </form>
    </div>
  );
}
