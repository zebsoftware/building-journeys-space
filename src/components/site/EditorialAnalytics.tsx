import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { compactNumber } from "@/lib/format";

export function EditorialAnalytics({ userId }: { userId: string }) {
  const { data, isError } = useQuery({
    queryKey: ["editorial-analytics", userId],
    queryFn: async () => {
      const [top, pending, confirmed, unsubscribed] = await Promise.all([
        supabase
          .from("posts")
          .select("id,slug,title,views,like_count,comment_count")
          .eq("status", "published")
          .order("views", { ascending: false })
          .order("id")
          .limit(10),
        supabase
          .from("newsletter_subscribers")
          .select("email", { count: "exact", head: true })
          .eq("status", "pending"),
        supabase
          .from("newsletter_subscribers")
          .select("email", { count: "exact", head: true })
          .eq("status", "confirmed"),
        supabase
          .from("newsletter_subscribers")
          .select("email", { count: "exact", head: true })
          .eq("status", "unsubscribed"),
      ]);
      for (const result of [top, pending, confirmed, unsubscribed]) {
        if (result.error) throw result.error;
      }
      return {
        top: top.data ?? [],
        pending: pending.count ?? 0,
        confirmed: confirmed.count ?? 0,
        unsubscribed: unsubscribed.count ?? 0,
      };
    },
  });

  return (
    <section className="mt-12 rounded-2xl border border-line bg-card p-6">
      <h2 className="font-display text-2xl">Editorial analytics</h2>
      <p className="mt-2 text-sm text-inksoft">
        Lifetime article views and database subscription statuses, not unique readers or delivery
        metrics.
      </p>
      {isError ? (
        <p role="alert" className="mt-4 text-sm text-destructive">
          Analytics could not load.
        </p>
      ) : !data ? (
        <p className="mt-4 text-sm text-inksoft">Loading analytics…</p>
      ) : (
        <>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {[
              { label: "Pending confirmation", value: data.pending },
              { label: "Confirmed", value: data.confirmed },
              { label: "Unsubscribed (local)", value: data.unsubscribed },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-line bg-background p-4">
                <p className="font-display text-2xl">{compactNumber(item.value)}</p>
                <p className="text-xs text-inksoft">{item.label}</p>
              </div>
            ))}
          </div>
          <h3 className="mt-6 font-display text-xl">Most read articles</h3>
          <ul className="mt-3 divide-y divide-line">
            {data.top.map((post) => (
              <li key={post.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
                <Link to="/post/$slug" params={{ slug: post.slug }} className="underline-link">
                  {post.title}
                </Link>
                <span className="text-xs text-inksoft">
                  {compactNumber(post.views)} views · {compactNumber(post.like_count)} reactions ·{" "}
                  {compactNumber(post.comment_count)} comments
                </span>
              </li>
            ))}
          </ul>
          {!data.top.length && (
            <p className="mt-3 text-sm text-inksoft">No published articles yet.</p>
          )}
        </>
      )}
    </section>
  );
}
