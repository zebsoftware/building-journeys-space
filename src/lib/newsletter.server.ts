import { createHash, randomBytes } from "node:crypto";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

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
  const site = process.env["NEWSLETTER_SITE_URL"];
  const sender = process.env["NEWSLETTER_FROM_EMAIL"];
  const segment = process.env["RESEND_NEWSLETTER_SEGMENT_ID"];
  if (!site || !sender || !segment || !process.env["RESEND_NEWSLETTER_API_KEY"]) {
    return json("Newsletter is temporarily unavailable.", 503);
  }
  if (request.method === "GET" && url.pathname === "/api/newsletter/confirm") {
    const token = url.searchParams.get("token") ?? "";
    if (!/^[a-f0-9]{64}$/.test(token)) return json("Invalid confirmation link.", 400);
    return new Response(
      `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Confirm newsletter</title><h1>Confirm The Founder Weekly</h1><p>Click below to confirm your subscription.</p><form method="post"><input type="hidden" name="token" value="${token}"><button>Confirm subscription</button></form></html>`,
      {
        headers: {
          ...headers,
          "Content-Type": "text/html; charset=utf-8",
          "Content-Security-Policy":
            "default-src 'none'; form-action 'self'; frame-ancestors 'none'",
        },
      },
    );
  }
  if (request.method !== "POST") return json("Method not allowed.", 405);
  if (request.headers.get("origin") !== url.origin) return json("Invalid origin.", 403);
  try {
    const body = await request.text();
    if (body.length > 2048) return json("Invalid request.", 400);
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
        subject: "Confirm your subscription to The Founder Weekly",
        text: `Confirm your subscription: ${link.href}\nIf you did not request this, ignore this email.`,
      });
      return json(generic);
    }
    if (url.pathname === "/api/newsletter/confirm") {
      const token = typeof data.token === "string" ? data.token : "";
      if (!/^[a-f0-9]{64}$/.test(token)) return json("Invalid confirmation link.", 400);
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
        return json("Confirmation link expired or invalid.", 400);
      }
      if (row.synced_at) return json("Your subscription is confirmed.");
      await resend("/contacts", { email: row.email, segments: [{ id: segment }] });
      const now = new Date().toISOString();
      const { error: updateError } = await supabaseAdmin
        .from("newsletter_subscribers")
        .update({ status: "confirmed", confirmed_at: now, synced_at: now })
        .eq("token_hash", hash(token));
      if (updateError) throw updateError;
      return json("Your subscription is confirmed.");
    }
    return json("Not found.", 404);
  } catch {
    return json("Newsletter request could not be completed. Please try again later.", 503);
  }
}
