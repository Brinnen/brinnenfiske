"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { signIn } from "@/app/actions";

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-12">
      <Link href="/" className="font-display text-3xl text-brand-deep">
        Brinnenfiske
      </Link>
      <h1 className="mt-8 text-2xl font-semibold">Logga in</h1>
      <p className="mt-2 text-muted">Välkommen tillbaka till släktens resor.</p>

      <form
        className="mt-8 space-y-4"
        action={(formData) => {
          startTransition(async () => {
            const result = await signIn(formData);
            if (result?.error) setError(result.error);
          });
        }}
      >
        <label className="block space-y-1.5">
          <span className="text-sm font-medium">E-post</span>
          <input className="input" type="email" name="email" required autoComplete="email" />
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm font-medium">Lösenord</span>
          <input
            className="input"
            type="password"
            name="password"
            required
            autoComplete="current-password"
            minLength={6}
          />
        </label>
        {error && <p className="text-sm text-danger">{error}</p>}
        <button className="btn btn-primary w-full" type="submit" disabled={pending}>
          {pending ? "Loggar in…" : "Logga in"}
        </button>
      </form>

      <p className="mt-6 text-sm text-muted">
        Inget konto?{" "}
        <Link href="/signup" className="font-semibold text-brand">
          Skapa ett
        </Link>
      </p>
    </main>
  );
}
