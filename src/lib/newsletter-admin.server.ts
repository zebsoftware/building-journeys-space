import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { campaignHtml } from "./campaign-content";
import { claimQuota } from "./traffic-quota.server";

const reply = (message: string, status = 200) =>
  Response.json({ message }, { status, headers: { "Cache-Control": "no-store" } });

export async function serveNewsletterAdmin(request: Request) {
  if (request.method !== "POST") return reply("Method not allowed.", 405);
  const origin = request.headers.get("origin");
  if (origin !== new URL(request.url).origin) return reply("Invalid origin.", 403);
  const bearer = request.headers.get("authorization");
  if (!bearer?.startsWith("Bearer ")) return reply("Sign in first.", 401);

  try {
    const { data, error } = await supabaseAdmin.auth.getUser(bearer.slice(7));
    if (error || !data.user) return reply("Invalid session.", 401);
    const role = await supabaseAdmin
      .from("user_roles")
      .select("role")
      .eq("user_id", data.user.id)
      .eq("role", "admin")
      .maybeSingle();
    if (role.error || !role.data) return reply("Admins only.", 403);
    const raw = await request.text();
    if (raw.length > 25000) return reply("Campaign too long.", 400);
    const input = JSON.parse(raw) as Record<string, unknown>;
    const subject = typeof input["subject"] === "string" ? input["subject"].trim() : "";
    const body = typeof input["body"] === "string" ? input["body"].trim() : "";
    if (!subject || subject.length > 150 || /[\r\n]/.test(subject) || !body || body.length > 20000)
      return reply("Enter a subject and message within the limits.", 400);
    const key = process.env["RESEND_NEWSLETTER_API_KEY"];
    const from = process.env["NEWSLETTER_FROM_EMAIL"];
    const segment = process.env["RESEND_NEWSLETTER_SEGMENT_ID"];
    if (!key || !from || !segment) return reply("Newsletter is not configured.", 503);
    const test = input["action"] === "test";
    if (!test && input["action"] !== "draft") return reply("Invalid action.", 400);
    if (test && !data.user.email) return reply("Your account has no email.", 400);
    if (!(await claimQuota(`admin-${test ? "test" : "draft"}:${data.user.id}`, test ? 5 : 10)))
      return reply("Hourly limit reached. Try again later.", 429);
    const payload = test
      ? {
          from,
          to: [data.user.email],
          subject: `[TEST] ${subject}`,
          html: campaignHtml(subject, body, true),
        }
      : {
          from,
          segment_id: segment,
          subject,
          html: campaignHtml(subject, body),
          send: false,
        };
    const response = await fetch(`https://api.resend.com/${test ? "emails" : "broadcasts"}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return reply("Resend rejected the request. Check API permissions.", 502);
    return reply(
      test ? "Test email accepted by Resend." : "Draft created in Resend. Review before sending.",
    );
  } catch {
    return reply("Campaign request failed.", 503);
  }
}
