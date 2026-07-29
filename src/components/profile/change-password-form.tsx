"use client";

import { useRef, useState, useTransition } from "react";
import { updatePassword } from "@/app/auth-actions";

export function ChangePasswordForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [pending, startTransition] = useTransition();

  return (
    <form
      ref={formRef}
      className="space-y-4"
      action={(formData) => {
        setError(null);
        setSuccess(false);
        startTransition(async () => {
          const result = await updatePassword(formData);
          if (result?.error) setError(result.error);
          else {
            setSuccess(true);
            formRef.current?.reset();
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
          placeholder="Minst 6 tecken"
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
      {success && (
        <p className="text-sm font-medium text-brand">Lösenordet är uppdaterat.</p>
      )}
      <button className="btn btn-primary" type="submit" disabled={pending}>
        {pending ? "Sparar…" : "Byt lösenord"}
      </button>
    </form>
  );
}
