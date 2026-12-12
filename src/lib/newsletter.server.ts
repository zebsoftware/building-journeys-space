import { createHash, randomBytes } from "node:crypto";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { newsletterConfirmationEmail } from "./newsletter-email";
import { newsletterPage } from "./newsletter-page";

const hash = (token: string) => createHash("sha256").update(token).digest("hex");
const headers = { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" };
const json = (message: string, status = 200) => Response.json({ message }, { status, headers });
const generic = "If eligible, check your inbox for a confirmation email.";

async function resend(path: string, body: unknown) {
  const key = process.env["RESEND_NEWSLETTER_API_KEY"];
  if (!key) throw new Error("Newsletter is not configured");
  const response = await fetch(`https://api.resend.com${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error("Newsletter provider request failed");
}

export async function serveNewsletter(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const confirmation = url.pathname === "/api/newsletter/confirm";
  const reply = (message: string, status = 200) =>
    confirmation ? newsletterPage(status === 400 ? "expired" : "error", status) : json(message, status);
  const site = process.env["NEWSLETTER_SITE_URL"];
  const sender = process.env["NEWSLETTER_FROM_EMAIL"];
  const segment = process.env["RESEND_NEWSLETTER_SEGMENT_ID"];
  if (!site || !sender || !segment || !process.env["RESEND_NEWSLETTER_API_KEY"]) {
    return reply("Newsletter is temporarily unavailable.", 503);
  }
  if (request.method === "GET" && confirmation) {
    const token = url.searchParams.get("token") ?? "";
    if (!/^[a-f0-9]{64}$/.test(token)) return newsletterPage("expired", 400);
    return newsletterPage("confirm", 200, token);
  }
  if (request.method === "GET") return Response.redirect(new URL("/", url), 303);
  if (request.method !== "POST") return reply("Method not allowed.", 405);
  // Confirmation is protected by a high-entropy, expiring bearer token and an explicit POST.
  // Email in-app browsers may send an opaque or missing Origin after a no-referrer navigation.
  const origin = request.headers.get("origin");
  const configuredOrigin = new URL(site).origin;
  const trustedOrigin = origin === url.origin || origin === configuredOrigin;
  const opaqueConfirmation = confirmation && (origin === null || origin === "null");
  if (!trustedOrigin && !opaqueConfirmation) return reply("Invalid origin.", 403);
  try {
    const body = await request.text();
    if (body.length > 2048) return reply("Invalid request.", 400);
    const data = (
      url.pathname === "/api/newsletter/confirm"
        ? { token: new URLSearchParams(body).get("token") }
        : JSON.parse(body)
    ) as { email?: unknown; consent?: unknown; token?: unknown };
    if (url.pathname === "/api/newsletter/subscribe") {
      const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
      if (
        email.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        data.consent !== true
      ) {
        return json("Enter a valid email and agree to receive the newsletter.", 400);
      }
      const { data: existing, error } = await supabaseAdmin
        .from("newsletter_subscribers")
        .select("status,requested_at")
        .eq("email", email)
        .maybeSingle();
      if (error) throw error;
      if (existing?.status === "confirmed") return json(generic);
      if (existing && Date.now() - Date.parse(existing.requested_at) < 3600000) {
        return json(generic);
      }
      const token = randomBytes(32).toString("hex");
      const now = new Date().toISOString();
      const { error: saveError } = await supabaseAdmin.from("newsletter_subscribers").upsert({
        email,
        status: "pending",
        token_hash: hash(token),
        consent_at: now,
        requested_at: now,
        confirmed_at: null,
        synced_at: null,
      });
      if (saveError) throw saveError;
      const link = new URL("/api/newsletter/confirm", site);
      link.searchParams.set("token", token);
      await resend("/emails", {
        from: sender,
        to: [email],
        ...newsletterConfirmationEmail(link),
      });
      return json(generic);
    }
    if (url.pathname === "/api/newsletter/confirm") {
      const token = typeof data.token === "string" ? data.token : "";
      if (!/^[a-f0-9]{64}$/.test(token)) return newsletterPage("expired", 400);
      const { data: row, error } = await supabaseAdmin
        .from("newsletter_subscribers")
        .select("email,status,requested_at,synced_at")
        .eq("token_hash", hash(token))
        .maybeSingle();
      if (error) throw error;
      if (
        !row ||
        row.status === "unsubscribed" ||
        Date.now() - Date.parse(row.requested_at) > 86400000
      ) {
        return newsletterPage("expired", 400);
      }
      if (row.synced_at) return newsletterPage("success");
      await resend("/contacts", { email: row.email, segments: [{ id: segment }] });
      const now = new Date().toISOString();
      const { error: updateError } = await supabaseAdmin
        .from("newsletter_subscribers")
        .update({ status: "confirmed", confirmed_at: now, synced_at: now })
        .eq("token_hash", hash(token));
      if (updateError) throw updateError;
      return newsletterPage("success");
    }
    return json("Not found.", 404);
  } catch {
    return reply("Newsletter request could not be completed. Please try again later.", 503);
  }
}
