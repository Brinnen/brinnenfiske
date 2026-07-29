import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient, getUser } from "@/lib/supabase/server";
import { signOut } from "@/app/actions";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const user = await getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, email, role, status")
    .eq("id", user.id)
    .single();

  if (!profile || profile.status === "pending") redirect("/pending");
  if (profile.status === "blocked") redirect("/blocked");

  const isAdmin = profile.role === "admin";

  return (
    <div className="min-h-screen">
      <header className="border-b border-border/80 bg-white/70 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <Link href="/dashboard" className="font-display text-2xl text-brand-deep">
            Brinnenfiske
          </Link>
          <div className="flex items-center gap-2 text-sm sm:gap-3">
            <Link href="/dashboard" className="btn btn-ghost hidden px-3 py-2 text-sm sm:inline-flex">
              Evenemang
            </Link>
            <Link href="/album" className="btn btn-ghost px-3 py-2 text-sm">
              Album
            </Link>
            <Link href="/stats" className="btn btn-ghost px-3 py-2 text-sm">
              Statistik
            </Link>
            {isAdmin && (
              <Link href="/admin/users" className="btn btn-ghost px-3 py-2 text-sm">
                Användare
              </Link>
            )}
            <span className="hidden text-muted md:inline">
              {profile.display_name || profile.email}
            </span>
            <form action={signOut}>
              <button type="submit" className="btn btn-ghost px-3 py-2 text-sm">
                Logga ut
              </button>
            </form>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-6 py-8">{children}</div>
    </div>
  );
}
