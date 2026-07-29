"use client";

import { useRef, useState, useTransition } from "react";
import { inviteParticipant, inviteSiteMember } from "@/app/actions";

export type InviteableMember = {
  id: string;
  email: string;
  display_name: string | null;
};

export function InviteForm({
  eventId,
  members,
}: {
  eventId: string;
  members: InviteableMember[];
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [pendingMemberId, setPendingMemberId] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium">Bjud in medlemmar</p>
        <p className="mt-1 text-xs text-muted">
          Välj bland godkända medlemmar som inte redan är med.
        </p>
        {members.length === 0 ? (
          <p className="mt-3 text-sm text-muted">Alla medlemmar är redan med.</p>
        ) : (
          <ul className="mt-3 max-h-56 space-y-2 overflow-y-auto">
            {members.map((member) => (
              <li
                key={member.id}
                className="flex items-center justify-between gap-3 rounded-2xl bg-background px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {member.display_name || member.email}
                  </p>
                  {member.display_name && (
                    <p className="truncate text-xs text-muted">{member.email}</p>
                  )}
                </div>
                <button
                  type="button"
                  className="btn btn-secondary shrink-0 px-3 py-1.5 text-xs"
                  disabled={pending}
                  onClick={() => {
                    setError(null);
                    setOk(null);
                    setPendingMemberId(member.id);
                    startTransition(async () => {
                      const result = await inviteSiteMember(eventId, member.id);
                      setPendingMemberId(null);
                      if (result?.error) setError(result.error);
                      else setOk(`${member.display_name || member.email} tillagd.`);
                    });
                  }}
                >
                  {pending && pendingMemberId === member.id ? "…" : "Bjud in"}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="border-t border-border pt-5">
        <form
          ref={formRef}
          className="space-y-3"
          action={(formData) => {
            setOk(null);
            setError(null);
            startTransition(async () => {
              const result = await inviteParticipant(eventId, formData);
              if (result?.error) setError(result.error);
              else {
                setOk("Inbjudan tillagd.");
                formRef.current?.reset();
              }
            });
          }}
        >
          <p className="text-sm font-medium">Bjud in via e-post</p>
          <p className="text-xs text-muted">För personer som inte har konto ännu.</p>
          <input
            className="input"
            name="email"
            type="email"
            required
            placeholder="epost@exempel.se"
          />
          <input className="input" name="display_name" placeholder="Namn (valfritt)" />
          <button className="btn btn-secondary" type="submit" disabled={pending}>
            {pending && !pendingMemberId ? "Bjuder in…" : "Lägg till"}
          </button>
        </form>
      </div>

      {error && <p className="text-sm text-danger">{error}</p>}
      {ok && <p className="text-sm text-brand">{ok}</p>}
    </div>
  );
}
