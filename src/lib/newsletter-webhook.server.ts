import { createHmac, timingSafeEqual } from "node:crypto";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

export function validWebhook(raw: string, headers: Headers, secret: string, now = Date.now()) {
  const id = headers.get("svix-id");
  const timestamp = headers.get("svix-timestamp");
  const signature = headers.get("svix-signature");
  if (!id || !timestamp || !signature || !secret.startsWith("whsec_")) return false;
  if (!/^\d+$/.test(timestamp) || Math.abs(now / 1000 - Number(timestamp)) > 300) return false;
  const expected = createHmac("sha256", Buffer.from(secret.slice(6), "base64"))
    .update(`${id}.${timestamp}.${raw}`)
    .digest();
  return signature.split(" ").some((item) => {
    const [version, value] = item.split(",");
    if (version !== "v1" || !value) return false;
    const actual = Buffer.from(value, "base64");
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  });
}

export async function serveNewsletterWebhook(request: Request) {
  if (request.method !== "POST") return new Response(null, { status: 405 });
  const secret = process.env["RESEND_NEWSLETTER_WEBHOOK_SECRET"];
  if (!secret) return new Response(null, { status: 503 });
  try {
    const raw = await request.text();
    if (raw.length > 65536 || !validWebhook(raw, request.headers, secret))
      return new Response(null, { status: 401 });
    const event = JSON.parse(raw) as {
      type?: string;
      created_at?: string;
      data?: { email?: string; unsubscribed?: boolean };
    };
    if (event.type !== "contact.updated" || event.data?.unsubscribed !== true)
      return new Response(null, { status: 204 });
    const email = event.data.email?.trim().toLowerCase();
    const date = Date.parse(event.created_at ?? "");
    if (!email || !Number.isFinite(date)) return new Response(null, { status: 400 });
    const { error } = await supabaseAdmin
      .from("newsletter_subscribers")
      .update({ status: "unsubscribed" })
      .eq("email", email)
      .lte("requested_at", new Date(date).toISOString());
    if (error) throw error;
    return new Response(null, { status: 204 });
  } catch {
    return new Response(null, { status: 503 });
  }
}
