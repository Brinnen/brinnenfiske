"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { signOut } from "@/app/actions";

export function AppHeader({
  displayName,
  isAdmin,
}: {
  displayName: string;
  isAdmin: boolean;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const links = [
    { href: "/dashboard", label: "Evenemang" },
    { href: "/album", label: "Album" },
    { href: "/stats", label: "Statistik" },
    ...(isAdmin ? [{ href: "/admin/users", label: "Användare" }] : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4">
        <Link
          href="/dashboard"
          className="min-w-0 truncate font-display text-xl text-brand-deep sm:text-2xl"
          onClick={() => setOpen(false)}
        >
          Brinnenfiske
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 text-sm md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="btn btn-ghost px-3 py-2 text-sm">
              {link.label}
            </Link>
          ))}
          <span className="mx-2 hidden max-w-[10rem] truncate text-muted lg:inline">
            {displayName}
          </span>
          <form action={signOut}>
            <button type="submit" className="btn btn-ghost px-3 py-2 text-sm">
              Logga ut
            </button>
          </form>
        </nav>

        {/* Mobile burger */}
        <button
          type="button"
          className="btn btn-secondary px-3 py-2 md:hidden"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={open ? "Stäng meny" : "Öppna meny"}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="relative block h-4 w-5" aria-hidden>
            <span
              className={`absolute left-0 top-0 h-0.5 w-full rounded bg-brand-deep transition ${
                open ? "top-1.5 rotate-45" : ""
              }`}
            />
            <span
              className={`absolute left-0 top-1.5 h-0.5 w-full rounded bg-brand-deep transition ${
                open ? "opacity-0" : ""
              }`}
            />
            <span
              className={`absolute left-0 top-3 h-0.5 w-full rounded bg-brand-deep transition ${
                open ? "top-1.5 -rotate-45" : ""
              }`}
            />
          </span>
        </button>
      </div>

      {open && (
        <div className="md:hidden">
          <button
            type="button"
            className="fixed inset-0 z-40 bg-brand-deep/40"
            aria-label="Stäng meny"
            onClick={() => setOpen(false)}
          />
          <nav
            id={panelId}
            className="absolute inset-x-0 top-full z-50 border-b border-border bg-white px-4 py-4 shadow-[0_18px_40px_rgba(15,61,44,0.12)]"
          >
            <p className="mb-3 truncate text-sm text-muted">{displayName}</p>
            <ul className="space-y-1">
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="block rounded-2xl px-4 py-3 text-base font-semibold text-brand-deep hover:bg-brand-soft"
                    onClick={() => setOpen(false)}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <form action={signOut} className="mt-3 border-t border-border pt-3">
              <button
                type="submit"
                className="w-full rounded-2xl px-4 py-3 text-left text-base font-semibold text-muted hover:bg-background"
              >
                Logga ut
              </button>
            </form>
          </nav>
        </div>
      )}
    </header>
  );
}
