# Brinnenfiske

Webbapp för att organisera släktens fiskeresor och liknande evenemang.

## Funktioner

- **Konto** med e-post/lösenord (Supabase Auth)
- **Evenemang** med datum, info och inbjudningar via e-post
- Inbjudna kopplas automatiskt när de skapar konto med samma e-post
- **Inköpslista** med realtidsuppdatering (Supabase Realtime)
- **Kvitto-uppladdning** via mobilkamera
- **Quiz** (t.ex. ”Vem får störst fisk?”)
- **Chatt** och **Dagbok** per evenemang — bevaras efter att evenemanget avslutats

## Stack

- Next.js (App Router) på Vercel
- Supabase (Auth, Postgres, Realtime, Storage)

## Setup

1. Kopiera miljövariabler:

```bash
cp .env.example .env.local
```

2. Fyll i från [Supabase Dashboard → Project Settings → API](https://supabase.com/dashboard/project/mxmulrdnadldscpfgamb/settings/api):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SITE_URL` (t.ex. `http://localhost:3000` lokalt, din Vercel-URL i prod)

3. I Supabase Auth:

- **URL Configuration** → lägg till Site URL och Redirect URLs (`…/auth/callback`)
- För enklast familjebruk: stäng av **Confirm email** under Authentication → Providers → Email

4. Installera och kör:

```bash
npm install
npm run dev
```

## Koppla Vercel ↔ Supabase

1. Vercel-projektet pekar på denna GitHub-repo.
2. Lägg samma tre env-variabler under **Project → Settings → Environment Variables** (Production + Preview).
3. Under Supabase Auth URL Configuration, lägg till din Vercel-domän som Site URL / Redirect.

Schema och RLS finns redan i Supabase-projektet `brinnenfiske` (eu-north-1).
