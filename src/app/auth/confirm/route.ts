import { type EmailOtpType } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const ALLOWED_TYPES = new Set<EmailOtpType>([
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
]);

function safePath(next: string | null) {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return "/dashboard";
  return next;
}

async function linkParticipantByEmail(
  supabase: Awaited<ReturnType<typeof createClient>>,
  email: string,
  userId: string,
) {
  await supabase
    .from("event_participants")
    .update({ user_id: userId, joined_at: new Date().toISOString() })
    .ilike("email", email)
    .is("user_id", null);
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const token_hash = searchParams.get("token_hash");
  const typeParam = searchParams.get("type");
  const next = safePath(searchParams.get("next"));
  const type =
    typeParam && ALLOWED_TYPES.has(typeParam as EmailOtpType)
      ? (typeParam as EmailOtpType)
      : null;

  if (token_hash && type) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash });

    if (!error) {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user?.email) {
        await linkParticipantByEmail(supabase, user.email, user.id);
      }

      return NextResponse.redirect(`${origin}${next}`);
    }

    const message =
      type === "recovery"
        ? "Återställningslänken är ogiltig eller har gått ut. Begär en ny."
        : "Bekräftelselänken är ogiltig eller har gått ut. Begär en ny.";

    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent(message)}`,
    );
  }

  return NextResponse.redirect(
    `${origin}/login?error=${encodeURIComponent("Ogiltig bekräftelselänk.")}`,
  );
}
