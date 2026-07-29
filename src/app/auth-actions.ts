"use server";

import { createClient } from "@/lib/supabase/server";

function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://brinnenfiske.vercel.app").replace(
    /\/$/,
    "",
  );
}

function mapAuthError(message: string) {
  if (/rate limit|over_email_send_rate_limit|email rate limit/i.test(message)) {
    return "För många e-postförsök just nu. Vänta en stund och försök igen.";
  }
  if (/already|registered|exists/i.test(message)) {
    return "Det finns redan ett konto med den e-posten. Logga in eller återställ lösenord.";
  }
  if (/confirm|verify|not confirmed/i.test(message)) {
    return "E-postadressen är inte bekräftad ännu. Kolla din inkorg (och skräppost).";
  }
  if (/invalid login|invalid credentials|wrong password/i.test(message)) {
    return "Fel e-post eller lösenord.";
  }
  return message;
}

export async function signUp(formData: FormData) {
  const supabase = await createClient();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const displayName = String(formData.get("display_name") || "").trim();

  if (!email || !password) {
    return { error: "E-post och lösenord krävs." };
  }
  if (password.length < 6) {
    return { error: "Lösenordet måste vara minst 6 tecken." };
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !anonKey) {
    return { error: "Saknar Supabase-konfiguration." };
  }

  // Use edge function + service role so signup does not send a confirmation email
  // (Supabase free-tier mail rate limits were blocking the signup flow).
  const response = await fetch(`${supabaseUrl}/functions/v1/signup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${anonKey}`,
      apikey: anonKey,
    },
    body: JSON.stringify({
      email,
      password,
      display_name: displayName || email.split("@")[0],
    }),
  });

  const payload = (await response.json().catch(() => ({}))) as {
    error?: string;
    ok?: boolean;
  };

  if (!response.ok || payload.error) {
    return { error: mapAuthError(payload.error || "Kunde inte skapa konto.") };
  }

  const { error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (signInError) {
    return { error: mapAuthError(signInError.message) };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user?.email) {
    await supabase
      .from("event_participants")
      .update({ user_id: user.id, joined_at: new Date().toISOString() })
      .ilike("email", user.email)
      .is("user_id", null);
  }

  // Approved users land on dashboard; pending users are redirected by app layout.
  return { ok: true as const };
}

export async function resendConfirmation(formData: FormData) {
  const supabase = await createClient();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  if (!email) return { error: "E-post krävs." };

  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
    options: {
      emailRedirectTo: `${siteUrl()}/auth/callback?next=/dashboard`,
    },
  });

  if (error) {
    return { error: mapAuthError(error.message) };
  }
  return { ok: true as const };
}

export async function requestPasswordReset(formData: FormData) {
  const supabase = await createClient();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  if (!email) return { error: "E-post krävs." };

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl()}/auth/callback?next=/reset-password`,
  });

  if (error) {
    return { error: mapAuthError(error.message) };
  }
  // Always show success to avoid email enumeration.
  return { ok: true as const };
}

export async function updatePassword(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "Sessionen har gått ut. Begär en ny återställningslänk." };
  }

  const password = String(formData.get("password") || "");
  const confirm = String(formData.get("confirm_password") || "");
  if (password.length < 6) {
    return { error: "Lösenordet måste vara minst 6 tecken." };
  }
  if (confirm && password !== confirm) {
    return { error: "Lösenorden matchar inte." };
  }

  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: error.message };
  return { ok: true as const };
}
