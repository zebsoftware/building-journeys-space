async function fetchPublicRows<T>(
  table: "posts" | "editorial_settings",
  params: Record<string, string>,
  signal: AbortSignal,
): Promise<T[] | null> {
  const base = process.env["SUPABASE_URL"] || import.meta.env["VITE_SUPABASE_URL"];
  const key =
    process.env["SUPABASE_PUBLISHABLE_KEY"] || import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
  if (!base || !key) return null;

  try {
    const url = new URL(`/rest/v1/${table}`, base);
    // Never use a visitor token or service-role key, and only query published posts.
    url.search = new URLSearchParams(
      table === "posts" ? { ...params, status: "eq.published" } : params,
    ).toString();
    const headers: Record<string, string> = { apikey: key };
    if (key.startsWith("eyJ")) {
      const payload = JSON.parse(
        Buffer.from(key.split(".")[1] ?? "", "base64url").toString("utf8"),
      );
      if (payload.role !== "anon") return null;
      headers["Authorization"] = `Bearer ${key}`;
    } else if (!key.startsWith("sb_publishable_")) return null;
    const response = await fetch(url, { headers, signal, cache: "no-store" });
    if (!response.ok) return null;
    const rows: unknown = await response.json();
    return Array.isArray(rows) ? (rows as T[]) : null;
  } catch {
    return null;
  }
}

export function fetchPublicPostRows<T>(params: Record<string, string>, signal: AbortSignal) {
  return fetchPublicRows<T>("posts", params, signal);
}

export function fetchPublicEditorialRows<T>(signal: AbortSignal) {
  return fetchPublicRows<T>(
    "editorial_settings",
    { select: "active_categories,featured_post_id,show_newsletter,show_community", id: "eq.true" },
    signal,
  );
}
