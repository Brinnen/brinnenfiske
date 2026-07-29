"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

const tabs = [
  { href: "", label: "Översikt" },
  { href: "/shopping", label: "Inköpslista" },
  { href: "/photos", label: "Bilder" },
  { href: "/quiz", label: "Quiz" },
  { href: "/chat", label: "Chatt" },
  { href: "/diary", label: "Dagbok" },
] as const;

export function EventTabs({
  eventId,
  active,
}: {
  eventId: string;
  active: string;
}) {
  const router = useRouter();
  const activeTab = tabs.find((tab) => tab.href === active) || tabs[0];

  return (
    <>
      {/* Mobile: compact select instead of horizontal scroll */}
      <div className="mt-6 md:hidden">
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-muted">Sektion</span>
          <select
            className="input"
            value={activeTab.href}
            onChange={(e) => {
              router.push(`/events/${eventId}${e.target.value}`);
            }}
          >
            {tabs.map((tab) => (
              <option key={tab.href || "overview"} value={tab.href}>
                {tab.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Desktop / tablet tabs */}
      <nav className="mt-6 hidden gap-1 border-b border-border pb-px md:flex">
        {tabs.map((tab) => {
          const path = `/events/${eventId}${tab.href}`;
          const isActive = tab.href === active;
          return (
            <Link
              key={tab.href || "overview"}
              href={path}
              className="nav-link whitespace-nowrap px-4 py-3"
              data-active={isActive ? "true" : "false"}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
