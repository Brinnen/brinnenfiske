"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState, useTransition } from "react";
import { resendConfirmation } from "@/app/auth-actions";

function CheckEmailContent() {
  const params = useSearchParams();
  const email = params.get("email") || "";
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-12">
      <Link href="/" className="font-display text-3xl text-brand-deep">
        Brinnenfiske
      </Link>
      <h1 className="mt-8 text-2xl font-semibold">Kolla din e-post</h1>
      <p className="mt-3 text-muted leading-relaxed">
        Vi har skickat en bekräftelselänk{email ? ` till ${email}` : ""}. Öppna mejlet och
        klicka på knappen. Efter bekräftelse väntar du på att admin godkänner kontot.
      </p>
      <p className="mt-3 text-sm text-muted">
        Ser du inget inom någon minut? Kolla skräppost/spam. Länken fungerar en gång och en
        begränsad tid. Du kan skicka om nedan.
      </p>

      <form
        className="mt-8 space-y-3"
        action={(formData) => {
          setMessage(null);
          setError(null);
          startTransition(async () => {
            const result = await resendConfirmation(formData);
            if (result?.error) setError(result.error);
            else setMessage("Nytt mejl skickat.");
          });
        }}
      >
        <input type="hidden" name="email" value={email} />
        <button className="btn btn-secondary w-full" type="submit" disabled={pending || !email}>
          {pending ? "Skickar…" : "Skicka igen"}
        </button>
      </form>
      {message && <p className="mt-3 text-sm text-brand">{message}</p>}
      {error && <p className="mt-3 text-sm text-danger">{error}</p>}

      <p className="mt-8 text-sm text-muted">
        Klar?{" "}
        <Link href="/login" className="font-semibold text-brand">
          Logga in
        </Link>
      </p>
    </main>
  );
}

export default function CheckEmailPage() {
  return (
    <Suspense fallback={<main className="p-8 text-muted">Laddar…</main>}>
      <CheckEmailContent />
    </Suspense>
  );
}
