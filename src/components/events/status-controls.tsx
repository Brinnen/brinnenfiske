"use client";

import { useTransition } from "react";
import { updateEventStatus } from "@/app/actions";

const options = [
  { value: "upcoming", label: "Kommande" },
  { value: "active", label: "Pågående" },
  { value: "completed", label: "Avslutad" },
] as const;

export function StatusControls({
  eventId,
  status,
}: {
  eventId: string;
  status: string;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-muted">Status</span>
      <select
        className="input w-auto py-2"
        value={status}
        disabled={pending}
        onChange={(e) => {
          const value = e.target.value as "upcoming" | "active" | "completed";
          startTransition(async () => {
            await updateEventStatus(eventId, value);
          });
        }}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
