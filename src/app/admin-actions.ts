"use server";

import { revalidatePath } from "next/cache";
import { createClient, getUser } from "@/lib/supabase/server";

async function requireAdmin() {
  const supabase = await createClient();
  const user = await getUser();
  if (!user) return { error: "Ej inloggad.", supabase: null as never, user: null as never };

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, status, email")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin" || profile?.status !== "approved") {
    return { error: "Endast admin.", supabase: null as never, user: null as never };
  }

  return { error: null, supabase, user };
}

export async function setUserStatus(userId: string, status: "pending" | "approved" | "blocked") {
  const gate = await requireAdmin();
  if (gate.error) return { error: gate.error };
  const { supabase, user } = gate;

  if (userId === user.id && status !== "approved") {
    return { error: "Du kan inte blockera eller sänka ditt eget konto." };
  }

  const { error } = await supabase
    .from("profiles")
    .update({ status })
    .eq("id", userId);

  if (error) return { error: error.message };

  if (status === "approved") {
    const { data: target } = await supabase
      .from("profiles")
      .select("email")
      .eq("id", userId)
      .single();

    if (target?.email) {
      await supabase
        .from("event_participants")
        .update({ user_id: userId, joined_at: new Date().toISOString() })
        .ilike("email", target.email)
        .is("user_id", null);
    }
  }

  revalidatePath("/admin/users");
  return { ok: true as const };
}

export async function setUserRole(userId: string, role: "admin" | "member") {
  const gate = await requireAdmin();
  if (gate.error) return { error: gate.error };
  const { supabase, user } = gate;

  if (userId === user.id && role !== "admin") {
    return { error: "Du kan inte ta bort din egen admin-roll här." };
  }

  const { error } = await supabase.from("profiles").update({ role }).eq("id", userId);
  if (error) return { error: error.message };

  revalidatePath("/admin/users");
  return { ok: true as const };
}
