import { createHmac } from "node:crypto";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

export function hourlyBucket(now = Date.now()) {
  return new Date(Math.floor(now / 3600000) * 3600000).toISOString();
}

export function visitorKey(request: Request) {
  // Trust the platform-provided address only on Vercel; never trust arbitrary forwarded chains.
  const ip = process.env["VERCEL"] === "1" ? request.headers.get("x-vercel-forwarded-for") : null;
  const secret = process.env["SUPABASE_SERVICE_ROLE_KEY"];
  if (!ip || !secret || ip.length > 128) return null;
  return createHmac("sha256", secret)
    .update("founder-traffic:" + ip)
    .digest("hex");
}

export async function claimQuota(scope: string, limit: number) {
  const { data, error } = await supabaseAdmin.rpc("claim_application_quota", {
    p_scope: scope,
    p_bucket: hourlyBucket(),
    p_limit: limit,
  });
  if (error) throw error;
  return data === true;
}

export async function serveView(request: Request) {
  const reply = (status: number) =>
    new Response(null, { status, headers: { "Cache-Control": "no-store" } });
  if (request.method !== "POST") return reply(405);
  if (request.headers.get("origin") !== new URL(request.url).origin) return reply(403);
  const visitor = visitorKey(request);
  if (!visitor) return reply(204);
  try {
    const raw = await request.text();
    if (raw.length > 512) return reply(400);
    const input = JSON.parse(raw) as { slug?: unknown };
    if (typeof input.slug !== "string" || !input.slug || input.slug.length > 160) return reply(400);
    const { error } = await supabaseAdmin.rpc("record_qualified_view", {
      p_slug: input.slug,
      p_visitor: visitor,
    });
    return reply(error ? 503 : 204);
  } catch {
    return reply(400);
  }
}
