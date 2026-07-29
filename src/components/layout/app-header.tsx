"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { signOut } from "@/app/actions";

function LogoutIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4" />
      <path d="M15 16l4-4-4-4" />
      <path d="M19 12H10" />
    </svg>
  );
}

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
    const onResize = () => {
      if (window.matchMedia("(min-width: 768px)").matches) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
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
          <Link
            href="/profile"
            className="mx-1 max-w-[10rem] truncate rounded-xl px-2 py-2 font-medium text-muted hover:bg-brand-soft hover:text-brand-deep"
            title="Min profil"
          >
            {displayName}
          </Link>
          <form action={signOut}>
            <button
              type="submit"
              className="btn btn-ghost px-2.5 py-2 text-muted"
              aria-label="Logga ut"
              title="Logga ut"
            >
              <LogoutIcon className="h-5 w-5" />
            </button>
          </form>
        </nav>

        {/* Mobile burger — wrapper so .btn display can't override md:hidden */}
        <div className="md:hidden">
          <button
            type="button"
            className="btn btn-secondary px-3 py-2"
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
            <Link
              href="/profile"
              className="mb-3 block truncate rounded-2xl px-4 py-3 text-sm font-semibold text-brand-deep hover:bg-brand-soft"
              onClick={() => setOpen(false)}
            >
              {displayName}
              <span className="mt-0.5 block text-xs font-normal text-muted">Min profil</span>
            </Link>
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
                className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-base font-semibold text-muted hover:bg-background"
                aria-label="Logga ut"
              >
                <LogoutIcon className="h-5 w-5 shrink-0" />
                Logga ut
              </button>
            </form>
          </nav>
        </div>
      )}
    </header>
  );
}
