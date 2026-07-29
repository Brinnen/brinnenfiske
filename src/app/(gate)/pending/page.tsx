import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient, getUser } from "@/lib/supabase/server";
import { signOut } from "@/app/actions";

export default async function PendingPage() {
  const supabase = await createClient();
  const user = await getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, email, status, role")
    .eq("id", user.id)
    .single();

  if (profile?.status === "approved") redirect("/dashboard");
  if (profile?.status === "blocked") redirect("/blocked");

  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-6 py-12">
      <Link href="/" className="font-display text-3xl text-brand-deep">
        Brinnenfiske
      </Link>
      <h1 className="mt-8 text-2xl font-semibold">Väntar på godkännande</h1>
      <p className="mt-3 leading-relaxed text-muted">
        Hej {profile?.display_name || profile?.email}! Ditt konto är skapat, men en admin
        måste godkänna dig innan du kommer in. Hör av dig till Axel om det dröjer.
      </p>
      <form action={signOut} className="mt-8">
        <button type="submit" className="btn btn-secondary">
          Logga ut
        </button>
      </form>
    </main>
  );
}
