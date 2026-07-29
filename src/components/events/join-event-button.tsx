"use client";

import { useState, useTransition } from "react";
import { joinEvent } from "@/app/actions";

export function JoinEventButton({ eventId }: { eventId: string }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <div className="space-y-2">
      <button
        type="button"
        className="btn btn-primary"
        disabled={pending}
        onClick={() => {
          setError(null);
          startTransition(async () => {
            const result = await joinEvent(eventId);
            if (result?.error) setError(result.error);
          });
        }}
      >
        {pending ? "Går med…" : "Gå med i evenemanget"}
      </button>
      {error && <p className="text-sm text-danger">{error}</p>}
    </div>
  );
}
