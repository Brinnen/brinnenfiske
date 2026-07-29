import { redirect } from "next/navigation";
import { createClient, getUser } from "@/lib/supabase/server";
import { AppHeader } from "@/components/layout/app-header";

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

  return (
    <div className="min-h-screen overflow-x-hidden">
      <AppHeader
        displayName={profile.display_name || profile.email}
        isAdmin={profile.role === "admin"}
      />
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">{children}</div>
    </div>
  );
}
