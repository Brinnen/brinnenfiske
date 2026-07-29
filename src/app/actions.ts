"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function signIn(formData: FormData) {
  const supabase = await createClient();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (/confirm|verify|not confirmed/i.test(error.message)) {
      return {
        error: "E-postadressen är inte bekräftad ännu. Kolla din inkorg (och skräppost).",
        needsConfirmation: true as const,
        email,
      };
    }
    if (/invalid login|invalid credentials|wrong password/i.test(error.message)) {
      return { error: "Fel e-post eller lösenord." };
    }
    return { error: error.message };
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

  const next = String(formData.get("next") || "/dashboard");
  redirect(next.startsWith("/") ? next : "/dashboard");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function createEvent(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Du måste vara inloggad." };

  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const location = String(formData.get("location") || "").trim();
  const startDate = String(formData.get("start_date") || "");
  const endDate = String(formData.get("end_date") || "");
  const inviteEmails = String(formData.get("invite_emails") || "");

  if (!title || !startDate) {
    return { error: "Titel och startdatum krävs." };
  }

  const { data: event, error } = await supabase
    .from("events")
    .insert({
      title,
      description: description || null,
      location: location || null,
      start_date: startDate,
      end_date: endDate || null,
      created_by: user.id,
      status: "upcoming",
    })
    .select()
    .single();

  if (error || !event) return { error: error?.message || "Kunde inte skapa evenemang." };

  const { data: profile } = await supabase
    .from("profiles")
    .select("email, display_name")
    .eq("id", user.id)
    .single();

  await supabase.from("event_participants").insert({
    event_id: event.id,
    email: profile?.email || user.email!,
    user_id: user.id,
    display_name: profile?.display_name,
    role: "owner",
    joined_at: new Date().toISOString(),
  });

  const emails = inviteEmails
    .split(/[,;\n]/)
    .map((e) => e.trim().toLowerCase())
    .filter((e) => e && e.includes("@") && e !== (user.email || "").toLowerCase());

  if (emails.length) {
    await supabase.from("event_participants").insert(
      emails.map((email) => ({
        event_id: event.id,
        email,
        role: "participant" as const,
      })),
    );
  }

  // Seed a few classic quiz questions
  const seedQuestions = [
    { question_text: "Vem får störst fisk?", question_type: "participant", sort_order: 1 },
    { question_text: "Vem får första fisken?", question_type: "participant", sort_order: 2 },
    { question_text: "Hur stor blir största fisken (kg)?", question_type: "number", sort_order: 3 },
    { question_text: "Vem får högst poäng på Yatzy?", question_type: "participant", sort_order: 4 },
    { question_text: "Vad blir högsta poäng på Yatzy?", question_type: "number", sort_order: 5 },
  ];
  await supabase.from("quiz_questions").insert(
    seedQuestions.map((q) => ({ ...q, event_id: event.id, created_by: user.id })),
  );

  revalidatePath("/dashboard");
  redirect(`/events/${event.id}`);
}

export async function updateEventStatus(eventId: string, status: "upcoming" | "active" | "completed") {
  const supabase = await createClient();
  const { error } = await supabase.from("events").update({ status }).eq("id", eventId);
  if (error) return { error: error.message };
  revalidatePath(`/events/${eventId}`);
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function inviteParticipant(eventId: string, formData: FormData) {
  const supabase = await createClient();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const displayName = String(formData.get("display_name") || "").trim();
  if (!email) return { error: "E-post krävs." };

  // If profile already exists, link immediately
  const { data: existing } = await supabase
    .from("profiles")
    .select("id, display_name")
    .ilike("email", email)
    .maybeSingle();

  const { error } = await supabase.from("event_participants").insert({
    event_id: eventId,
    email,
    display_name: displayName || existing?.display_name || null,
    user_id: existing?.id || null,
    role: "participant",
    joined_at: existing ? new Date().toISOString() : null,
  });

  if (error) return { error: error.message };
  revalidatePath(`/events/${eventId}`);
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function inviteSiteMember(eventId: string, memberId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ej inloggad." };

  const { data: member } = await supabase
    .from("profiles")
    .select("id, email, display_name, status")
    .eq("id", memberId)
    .eq("status", "approved")
    .maybeSingle();

  if (!member) return { error: "Medlemmen hittades inte." };

  const { data: alreadyByUser } = await supabase
    .from("event_participants")
    .select("id")
    .eq("event_id", eventId)
    .eq("user_id", member.id)
    .maybeSingle();

  const { data: alreadyByEmail } = await supabase
    .from("event_participants")
    .select("id")
    .eq("event_id", eventId)
    .ilike("email", member.email)
    .maybeSingle();

  if (alreadyByUser || alreadyByEmail) {
    return { error: "Personen är redan med i evenemanget." };
  }

  const { error } = await supabase.from("event_participants").insert({
    event_id: eventId,
    email: member.email.toLowerCase(),
    display_name: member.display_name,
    user_id: member.id,
    role: "participant",
    joined_at: new Date().toISOString(),
  });

  if (error) return { error: error.message };
  revalidatePath(`/events/${eventId}`);
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function joinEvent(eventId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) return { error: "Ej inloggad." };

  const { data: profile } = await supabase
    .from("profiles")
    .select("email, display_name")
    .eq("id", user.id)
    .single();

  const email = (profile?.email || user.email).toLowerCase();

  const { data: existing } = await supabase
    .from("event_participants")
    .select("id, user_id")
    .eq("event_id", eventId)
    .ilike("email", email)
    .maybeSingle();

  if (existing?.user_id === user.id) {
    return { ok: true };
  }

  if (existing) {
    const { error } = await supabase
      .from("event_participants")
      .update({
        user_id: user.id,
        display_name: profile?.display_name,
        joined_at: new Date().toISOString(),
      })
      .eq("id", existing.id);
    if (error) return { error: error.message };
  } else {
    const { error } = await supabase.from("event_participants").insert({
      event_id: eventId,
      email,
      user_id: user.id,
      display_name: profile?.display_name,
      role: "participant",
      joined_at: new Date().toISOString(),
    });
    if (error) return { error: error.message };
  }

  revalidatePath(`/events/${eventId}`);
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function addShoppingItem(eventId: string, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ej inloggad." };

  const name = String(formData.get("name") || "").trim();
  const quantity = String(formData.get("quantity") || "").trim();
  const categoryRaw = String(formData.get("category") || "buy");
  const category = categoryRaw === "pack" ? "pack" : "buy";
  if (!name) return { error: "Namn krävs." };

  const { error } = await supabase.from("shopping_items").insert({
    event_id: eventId,
    name,
    quantity: quantity || null,
    category,
    created_by: user.id,
  });

  if (error) return { error: error.message };
  revalidatePath(`/events/${eventId}/shopping`);
  return { ok: true };
}

export async function toggleShoppingItem(itemId: string, checked: boolean, eventId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ej inloggad." };

  const { error } = await supabase
    .from("shopping_items")
    .update({
      checked,
      checked_by: checked ? user.id : null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", itemId);

  if (error) return { error: error.message };
  revalidatePath(`/events/${eventId}/shopping`);
  return { ok: true };
}

export async function deleteShoppingItem(itemId: string, eventId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("shopping_items").delete().eq("id", itemId);
  if (error) return { error: error.message };
  revalidatePath(`/events/${eventId}/shopping`);
  return { ok: true };
}

export async function uploadReceipt(eventId: string, formData: FormData) {
  const { isAllowedImage, fileExtension } = await import("@/lib/media");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ej inloggad." };

  const file = formData.get("file") as File | null;
  const note = String(formData.get("note") || "").trim();
  if (!file || file.size === 0) return { error: "Välj en bild av kvittot." };
  if (!isAllowedImage(file) && file.type !== "application/pdf") {
    return { error: "Formatet stöds inte. Använd JPEG, PNG, HEIC, WebP eller PDF." };
  }

  const ext = fileExtension(file);
  const path = `${eventId}/${user.id}/${Date.now()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("receipts")
    .upload(path, file, { contentType: file.type || "image/jpeg", upsert: false });

  if (uploadError) return { error: uploadError.message };

  const { error } = await supabase.from("receipts").insert({
    event_id: eventId,
    uploaded_by: user.id,
    file_path: path,
    note: note || null,
  });

  if (error) return { error: error.message };
  revalidatePath(`/events/${eventId}/shopping`);
  return { ok: true };
}

export async function uploadEventPhoto(eventId: string, formData: FormData) {
  const { isAllowedImage, fileExtension } = await import("@/lib/media");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ej inloggad." };

  const file = formData.get("file") as File | null;
  const caption = String(formData.get("caption") || "").trim();
  if (!file || file.size === 0) return { error: "Välj eller ta en bild." };
  if (!isAllowedImage(file)) {
    return { error: "Formatet stöds inte. Använd JPEG, PNG, HEIC, HEIF, WebP eller AVIF." };
  }
  if (file.size > 20 * 1024 * 1024) {
    return { error: "Bilden är för stor (max 20 MB)." };
  }

  const ext = fileExtension(file);
  const path = `${eventId}/${user.id}/${Date.now()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("event-photos")
    .upload(path, file, { contentType: file.type || "image/jpeg", upsert: false });

  if (uploadError) return { error: uploadError.message };

  const { error } = await supabase.from("event_photos").insert({
    event_id: eventId,
    uploaded_by: user.id,
    file_path: path,
    mime_type: file.type || null,
    caption: caption || null,
  });

  if (error) return { error: error.message };
  revalidatePath(`/events/${eventId}/photos`);
  revalidatePath("/album");
  revalidatePath("/profile");
  return { ok: true };
}

export async function deleteEventPhoto(photoId: string, eventId: string, filePath: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ej inloggad." };

  await supabase.storage.from("event-photos").remove([filePath]);
  const { error } = await supabase.from("event_photos").delete().eq("id", photoId);
  if (error) return { error: error.message };
  revalidatePath(`/events/${eventId}/photos`);
  revalidatePath("/album");
  revalidatePath("/profile");
  return { ok: true };
}

export async function addQuizQuestion(eventId: string, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ej inloggad." };

  const questionText = String(formData.get("question_text") || "").trim();
  const questionType = String(formData.get("question_type") || "text");
  if (!questionText) return { error: "Fråga krävs." };

  const { count } = await supabase
    .from("quiz_questions")
    .select("*", { count: "exact", head: true })
    .eq("event_id", eventId);

  const { error } = await supabase.from("quiz_questions").insert({
    event_id: eventId,
    question_text: questionText,
    question_type: questionType,
    sort_order: (count || 0) + 1,
    created_by: user.id,
  });

  if (error) return { error: error.message };
  revalidatePath(`/events/${eventId}/quiz`);
  return { ok: true };
}

export async function deleteQuizQuestion(questionId: string, eventId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ej inloggad." };

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, status")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin" || profile?.status !== "approved") {
    return { error: "Endast admin kan ta bort frågor." };
  }

  // Answers cascade if FK exists; otherwise delete answers first.
  await supabase.from("quiz_answers").delete().eq("question_id", questionId);
  const { error } = await supabase.from("quiz_questions").delete().eq("id", questionId);
  if (error) return { error: error.message };

  revalidatePath(`/events/${eventId}/quiz`);
  revalidatePath("/stats");
  return { ok: true };
}

export async function saveQuizAnswer(questionId: string, eventId: string, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ej inloggad." };

  const answerText = String(formData.get("answer_text") || "").trim();
  const answerNumberRaw = String(formData.get("answer_number") || "").trim();
  const answerNumber = answerNumberRaw ? Number(answerNumberRaw) : null;

  const { error } = await supabase.from("quiz_answers").upsert(
    {
      question_id: questionId,
      user_id: user.id,
      answer_text: answerText || null,
      answer_number: answerNumber,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "question_id,user_id" },
  );

  if (error) return { error: error.message };
  revalidatePath(`/events/${eventId}/quiz`);
  return { ok: true };
}

export async function sendChatMessage(eventId: string, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ej inloggad." };

  const content = String(formData.get("content") || "").trim();
  if (!content) return { error: "Meddelande krävs." };

  const { error } = await supabase.from("chat_messages").insert({
    event_id: eventId,
    user_id: user.id,
    content,
  });

  if (error) return { error: error.message };
  revalidatePath(`/events/${eventId}/chat`);
  return { ok: true };
}

export async function createDiaryPost(eventId: string, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ej inloggad." };

  const title = String(formData.get("title") || "").trim();
  const content = String(formData.get("content") || "").trim();
  if (!content) return { error: "Inlägg krävs." };

  const { error } = await supabase.from("diary_posts").insert({
    event_id: eventId,
    user_id: user.id,
    title: title || null,
    content,
  });

  if (error) return { error: error.message };
  revalidatePath(`/events/${eventId}/diary`);
  return { ok: true };
}
