"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { signUp } from "@/app/actions";

export default function SignupPage() {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-12">
      <Link href="/" className="font-display text-3xl text-brand-deep">
        Brinnenfiske
      </Link>
      <h1 className="mt-8 text-2xl font-semibold">Skapa konto</h1>
      <p className="mt-2 text-muted">Använd samma e-post som du blir inbjuden med.</p>

      <form
        className="mt-8 space-y-4"
        action={(formData) => {
          startTransition(async () => {
            const result = await signUp(formData);
            if (result?.error) setError(result.error);
          });
        }}
      >
        <label className="block space-y-1.5">
          <span className="text-sm font-medium">Namn</span>
          <input className="input" type="text" name="display_name" autoComplete="name" />
        </label>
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
            autoComplete="new-password"
            minLength={6}
          />
        </label>
        {error && <p className="text-sm text-danger">{error}</p>}
        <button className="btn btn-primary w-full" type="submit" disabled={pending}>
          {pending ? "Skapar konto…" : "Skapa konto"}
        </button>
      </form>

      <p className="mt-6 text-sm text-muted">
        Har du konto?{" "}
        <Link href="/login" className="font-semibold text-brand">
          Logga in
        </Link>
      </p>
    </main>
  );
}
