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
    return "För många e-postförsök just nu. Supabase begränsar bekräftelsemejl (ca några per timme på gratisplanen). Vänta ~30–60 minuter och försök igen.";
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

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { display_name: displayName || email.split("@")[0] },
      // Used by default ConfirmationURL (PKCE). Custom templates use /auth/confirm + token_hash.
      emailRedirectTo: `${siteUrl()}/auth/callback?next=/dashboard`,
    },
  });

  if (error) {
    return { error: mapAuthError(error.message) };
  }

  // If email confirmation is enabled, there is often no session yet.
  if (!data.session) {
    return { needsConfirmation: true as const, email };
  }

  if (data.user) {
    await supabase
      .from("event_participants")
      .update({ user_id: data.user.id, joined_at: new Date().toISOString() })
      .ilike("email", email)
      .is("user_id", null);
  }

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
