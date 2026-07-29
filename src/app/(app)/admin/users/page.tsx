import { redirect } from "next/navigation";
import { createClient, getUser } from "@/lib/supabase/server";
import {
  UserManagementTable,
  type AdminUserRow,
} from "@/components/admin/user-management-table";

export default async function AdminUsersPage() {
  const supabase = await createClient();
  const user = await getUser();
  if (!user) redirect("/login");

  const { data: me } = await supabase
    .from("profiles")
    .select("role, status")
    .eq("id", user.id)
    .single();

  if (me?.role !== "admin" || me?.status !== "approved") {
    redirect("/dashboard");
  }

  const { data: users } = await supabase
    .from("profiles")
    .select("id, email, display_name, role, status, created_at")
    .order("created_at", { ascending: false });

  return (
    <div>
      <h1 className="font-display text-4xl text-brand-deep">Användare</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Godkänn nya konton och blockera dem som inte ska ha tillgång. Endast godkända
        medlemmar kommer in till evenemang, listor och chatt.
      </p>
      <div className="mt-8">
        <UserManagementTable
          users={(users || []) as AdminUserRow[]}
          currentUserId={user.id}
        />
      </div>
    </div>
  );
}
