import Link from "next/link";
import { ReactNode } from "react";

const tabs = [
  { href: "", label: "Översikt" },
  { href: "/shopping", label: "Inköpslista" },
  { href: "/photos", label: "Bilder" },
  { href: "/quiz", label: "Quiz" },
  { href: "/chat", label: "Chatt" },
  { href: "/diary", label: "Dagbok" },
];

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
    <div>
      <Link href="/dashboard" className="text-sm font-medium text-muted hover:text-brand">
        ← Alla evenemang
      </Link>
      <h1 className="mt-4 font-display text-3xl text-brand-deep sm:text-4xl">{title}</h1>
      <nav className="mt-6 flex gap-1 overflow-x-auto border-b border-border pb-px">
        {tabs.map((tab) => {
          const path = `/events/${eventId}${tab.href}`;
          const isActive = tab.href === active;
          return (
            <Link
              key={tab.href}
              href={path}
              className="nav-link whitespace-nowrap px-4 py-3"
              data-active={isActive ? "true" : "false"}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-8">{children}</div>
    </div>
  );
}
