"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { updatePassword } from "@/app/auth-actions";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-12">
      <Link href="/" className="font-display text-3xl text-brand-deep">
        Brinnenfiske
      </Link>
      <h1 className="mt-8 text-2xl font-semibold">Nytt lösenord</h1>
      <p className="mt-2 text-muted">Välj ett nytt lösenord för ditt konto.</p>

      <form
        className="mt-8 space-y-4"
        action={(formData) => {
          setError(null);
          startTransition(async () => {
            const result = await updatePassword(formData);
            if (result?.error) setError(result.error);
            else {
              router.push("/dashboard");
              router.refresh();
            }
          });
        }}
      >
        <label className="block space-y-1.5">
          <span className="text-sm font-medium">Nytt lösenord</span>
          <input
            className="input"
            type="password"
            name="password"
            required
            autoComplete="new-password"
            minLength={6}
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm font-medium">Bekräfta lösenord</span>
          <input
            className="input"
            type="password"
            name="confirm_password"
            required
            autoComplete="new-password"
            minLength={6}
          />
        </label>
        {error && <p className="text-sm text-danger">{error}</p>}
        <button className="btn btn-primary w-full" type="submit" disabled={pending}>
          {pending ? "Sparar…" : "Spara lösenord"}
        </button>
      </form>
    </main>
  );
}
