# Auth e-postmallar (Brinnenfiske)

HTML-mallarna ligger i den här mappen. Appen använder `/auth/confirm?token_hash=…` så länkar funkar även när mejlet öppnas i en annan webbläsare än där du registrerade dig.

## 1. URL-konfiguration (måste stämma)

https://supabase.com/dashboard/project/mxmulrdnadldscpfgamb/auth/url-configuration

1. **Site URL:** `https://brinnenfiske.vercel.app`
2. **Redirect URLs** — lägg till:
   - `https://brinnenfiske.vercel.app/**`
   - `http://localhost:3000/**`

## 2. Klistra in mallar

https://supabase.com/dashboard/project/mxmulrdnadldscpfgamb/auth/templates

### Confirm signup
- **Subject:** `Bekräfta din e-post – Brinnenfiske`
- **Body:** hela innehållet i `confirm-signup.html`

### Reset password
- **Subject:** `Återställ lösenord – Brinnenfiske`
- **Body:** hela innehållet i `reset-password.html`

### Invite
- **Subject:** `Du är inbjuden till Brinnenfiske`
- **Body:** hela innehållet i `invite.html`

## 3. (Valfritt) push via API

Om du har en [Supabase access token](https://supabase.com/dashboard/account/tokens):

```bash
export SUPABASE_ACCESS_TOKEN=sbp_...
node scripts/push-auth-templates.mjs
```
