"use client";

import { useState, useTransition } from "react";
import { inviteParticipant } from "@/app/actions";

export function InviteForm({ eventId }: { eventId: string }) {
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="space-y-3"
      action={(formData) => {
        setOk(false);
        setError(null);
        startTransition(async () => {
          const result = await inviteParticipant(eventId, formData);
          if (result?.error) setError(result.error);
          else {
            setOk(true);
            (document.getElementById("invite-form") as HTMLFormElement | null)?.reset();
          }
        });
      }}
      id="invite-form"
    >
      <p className="text-sm font-medium">Bjud in deltagare</p>
      <input className="input" name="email" type="email" required placeholder="epost@exempel.se" />
      <input className="input" name="display_name" placeholder="Namn (valfritt)" />
      {error && <p className="text-sm text-danger">{error}</p>}
      {ok && <p className="text-sm text-brand">Inbjudan tillagd.</p>}
      <button className="btn btn-secondary" type="submit" disabled={pending}>
        {pending ? "Bjuder in…" : "Lägg till"}
      </button>
    </form>
  );
}
