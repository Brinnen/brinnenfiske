#!/usr/bin/env node
/**
 * Pushes Brinnenfiske auth email templates + URL config to the Supabase project.
 * Requires: SUPABASE_ACCESS_TOKEN (https://supabase.com/dashboard/account/tokens)
 */
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const PROJECT_REF = "mxmulrdnadldscpfgamb";
const SITE_URL = "https://brinnenfiske.vercel.app";
const token = process.env.SUPABASE_ACCESS_TOKEN;

if (!token) {
  console.error("Missing SUPABASE_ACCESS_TOKEN");
  process.exit(1);
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const confirm = readFileSync(resolve(root, "supabase/templates/confirm-signup.html"), "utf8");
const reset = readFileSync(resolve(root, "supabase/templates/reset-password.html"), "utf8");
const invite = readFileSync(resolve(root, "supabase/templates/invite.html"), "utf8");

const body = {
  site_url: SITE_URL,
  uri_allow_list: `${SITE_URL}/**,http://localhost:3000/**`,
  mailer_subjects_confirmation: "Bekräfta din e-post – Brinnenfiske",
  mailer_templates_confirmation_content: confirm,
  mailer_subjects_recovery: "Återställ lösenord – Brinnenfiske",
  mailer_templates_recovery_content: reset,
  mailer_subjects_invite: "Du är inbjuden till Brinnenfiske",
  mailer_templates_invite_content: invite,
};

const res = await fetch(`https://api.supabase.com/v1/projects/${PROJECT_REF}/config/auth`, {
  method: "PATCH",
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify(body),
});

const text = await res.text();
if (!res.ok) {
  console.error("Failed:", res.status, text);
  process.exit(1);
}

console.log("Auth email templates + Site URL updated for", PROJECT_REF);
