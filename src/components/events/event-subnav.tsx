import Link from "next/link";
import { ReactNode } from "react";
import { EventTabs } from "@/components/events/event-tabs";

export function EventSubnav({
  eventId,
  title,
  active,
  children,
}: {
  eventId: string;
  title: string;
  active: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <Link href="/dashboard" className="text-sm font-medium text-muted hover:text-brand">
        ← Alla evenemang
      </Link>
      <h1 className="mt-4 break-words font-display text-3xl text-brand-deep sm:text-4xl">
        {title}
      </h1>
      <EventTabs eventId={eventId} active={active} />
      <div className="mt-8 min-w-0">{children}</div>
    </div>
  );
}
