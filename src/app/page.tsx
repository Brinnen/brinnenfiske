import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect("/dashboard");

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(42,111,124,0.28),transparent_70%)] animate-drift" />
        <div className="absolute bottom-0 right-0 h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle,rgba(31,107,74,0.22),transparent_70%)]" />
      </div>

      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col px-6 py-8">
        <header className="flex items-center justify-between">
          <p className="font-display text-2xl text-brand-deep">Brinnenfiske</p>
          <div className="flex gap-3">
            <Link href="/login" className="btn btn-secondary">
              Logga in
            </Link>
            <Link href="/signup" className="btn btn-primary">
              Skapa konto
            </Link>
          </div>
        </header>

        <section className="mt-16 grid flex-1 items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="animate-rise">
            <p className="font-display text-5xl leading-[1.05] text-brand-deep sm:text-7xl">
              Brinnenfiske
            </p>
            <h1 className="mt-5 max-w-xl text-2xl font-medium leading-snug text-foreground sm:text-3xl">
              Allt för släktens fiskeresor — på ett ställe.
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
              Planera evenemang, bjuda in familjen, handla tillsammans i realtid,
              tippa i quizet och spara minnen i dagboken.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/signup" className="btn btn-primary">
                Kom igång
              </Link>
              <Link href="/login" className="btn btn-secondary">
                Jag har redan konto
              </Link>
            </div>
          </div>

          <div className="relative animate-rise-delay">
            <div className="hero-ripple relative overflow-hidden rounded-[2rem] bg-[linear-gradient(160deg,#0f3d2c_0%,#1f6b4a_42%,#2a6f7c_100%)] p-8 text-white shadow-[0_30px_80px_rgba(15,61,44,0.35)] min-h-[22rem] flex flex-col justify-end">
              <div className="absolute inset-0 opacity-30 bg-[url('data:image/svg+xml,%3Csvg width=%2260%22 height=%2260%22 viewBox=%220 0 60 60%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg fill=%22none%22 fill-rule=%22evenodd%22%3E%3Cg fill=%22%23ffffff%22 fill-opacity=%220.25%22%3E%3Cpath d=%22M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')]" />
              <div className="relative z-10">
                <p className="text-sm uppercase tracking-[0.2em] text-white/70">På bryggan</p>
                <p className="mt-3 font-display text-3xl leading-tight">
                  Inköpslista, quiz, chatt och dagbok — bevarat för nästa resa.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
