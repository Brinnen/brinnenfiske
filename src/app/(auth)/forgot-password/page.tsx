"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { requestPasswordReset } from "@/app/auth-actions";

export default function ForgotPasswordPage() {
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-12">
      <Link href="/" className="font-display text-3xl text-brand-deep">
        Brinnenfiske
      </Link>
      <h1 className="mt-8 text-2xl font-semibold">Glömt lösenord</h1>
      <p className="mt-2 text-muted">Vi skickar en länk för att välja nytt lösenord.</p>

      <form
        className="mt-8 space-y-4"
        action={(formData) => {
          setMessage(null);
          setError(null);
          startTransition(async () => {
            const result = await requestPasswordReset(formData);
            if (result?.error) setError(result.error);
            else setMessage("Kolla din e-post för återställningslänken.");
          });
        }}
      >
        <label className="block space-y-1.5">
          <span className="text-sm font-medium">E-post</span>
          <input className="input" type="email" name="email" required autoComplete="email" />
        </label>
        {error && <p className="text-sm text-danger">{error}</p>}
        {message && <p className="text-sm text-brand">{message}</p>}
        <button className="btn btn-primary w-full" type="submit" disabled={pending}>
          {pending ? "Skickar…" : "Skicka länk"}
        </button>
      </form>

      <p className="mt-6 text-sm text-muted">
        <Link href="/login" className="font-semibold text-brand">
          Tillbaka till login
        </Link>
      </p>
    </main>
  );
}
