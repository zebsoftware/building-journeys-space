import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { NewsletterComposer } from "@/components/site/NewsletterComposer";
import { EditorialAnalytics } from "@/components/site/EditorialAnalytics";
import { EditorialAdmin } from "@/components/site/EditorialAdmin";
import { Container, SiteLayout } from "@/components/site/SiteLayout";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { categoryLabel } from "@/lib/categories";
import { compactNumber, formatDate } from "@/lib/format";
import type { PostRow } from "@/lib/posts";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin dashboard — The Founder" },
      { name: "description", content: "Moderate posts, comments and reports across The Founder." },
      { property: "og:title", content: "Admin dashboard — The Founder" },
      { property: "og:description", content: "Community moderation tools." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

type ReportRow = {
  id: string;
  reason: string;
  resolved: boolean;
  created_at: string;
  post_id: string | null;
  comment_id: string | null;
};

function AdminPage() {
  const { isAdmin, loading, user } = useAuth();
  const qc = useQueryClient();

  const { data: subscribers = [], isError: subscribersError } = useQuery({
    queryKey: ["admin-newsletter", user?.id],
    enabled: !loading && Boolean(user) && isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("newsletter_subscribers")
        .select("email,status,confirmed_at,synced_at")
        .order("requested_at", { ascending: false })
        .limit(100);
      if (error) throw error;
      return data ?? [];
    },
  });

  const { data: siteStats, isError: statsError } = useQuery({
    queryKey: ["admin-stats", user?.id],
    enabled: !loading && Boolean(user) && isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("admin_site_stats");
      if (error) throw error;
      const stats = (
        data as unknown as Array<{
          total_posts: number;
          published_posts: number;
          total_views: number;
          open_reports: number;
        }>
      )?.[0];
      if (!stats)
        throw new Error("Admin statistics unavailable. Apply the latest Supabase migrations.");
      return {
        posts: Number(stats.total_posts),
        published: Number(stats.published_posts),
        views: Number(stats.total_views),
        openReports: Number(stats.open_reports),
      };
    },
  });

  const { data: posts = [] } = useQuery({
    queryKey: ["admin-posts", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("posts")
        .select("id,slug,title,category,status,views,like_count,comment_count,created_at,author_id")
        .order("created_at", { ascending: false })
        .limit(60);
      if (error) throw error;
      return (data ?? []) as unknown as PostRow[];
    },
    enabled: !loading && Boolean(user) && isAdmin,
  });

  const {
    data: reports = [],
    isError: reportsError,
    isLoading: reportsLoading,
  } = useQuery({
    queryKey: ["admin-reports", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("reports")
        .select("id,reason,resolved,created_at,post_id,comment_id")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as ReportRow[];
    },
    enabled: !loading && Boolean(user) && isAdmin,
  });

  const { data: comments = [] } = useQuery({
    queryKey: ["admin-comments", user?.id],
    enabled: !loading && Boolean(user) && isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("comments")
        .select("id,post_id,body,created_at,author_id")
        .order("created_at", { ascending: false })
        .limit(100);
      if (error) throw error;
      return data ?? [];
    },
  });

  const removeComment = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("comments").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin-comments"] });
      toast.success("Comment removed");
    },
    onError: () => toast.error("Could not remove comment"),
  });

  const setStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: "draft" | "published" }) => {
      const { error } = await supabase
        .from("posts")
        .update(
          status === "published" ? { status, published_at: new Date().toISOString() } : { status },
        )
        .eq("id", id)
        .select("id")
        .single();
      if (error) throw error;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin-posts"] });
      void qc.invalidateQueries({ queryKey: ["admin-stats"] });
      void qc.invalidateQueries({ queryKey: ["posts"] });
      toast.success("Post updated");
    },
    onError: () => toast.error("Couldn't update the post."),
  });

  const removePost = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("posts").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin-posts"] });
      void qc.invalidateQueries({ queryKey: ["posts"] });
      toast.success("Post deleted");
    },
  });

  const resolveReport = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("reports")
        .update({ resolved: true })
        .eq("id", id)
        .select("id")
        .single();
      if (error) throw error;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin-reports"] });
      void qc.invalidateQueries({ queryKey: ["admin-stats"] });
      toast.success("Report resolved");
    },
    onError: () => toast.error("Could not resolve report"),
  });

  if (loading) {
    return (
      <SiteLayout>
        <Container className="py-24 text-center text-sm text-inksoft">Loading…</Container>
      </SiteLayout>
    );
  }

  if (!user || !isAdmin) {
    return (
      <SiteLayout>
        <Container className="py-24 text-center">
          <h1 className="font-display text-3xl">Admins only</h1>
          <p className="mt-3 text-sm text-inksoft">This dashboard is restricted to moderators.</p>
          <Link to="/" className="mt-6 inline-block underline-link text-sm text-inksoft">
            Back home
          </Link>
        </Container>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <Container className="py-14">
        <h1 className="font-display text-4xl tracking-tight">Admin dashboard</h1>

        <div className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4">
          {[
            { label: "Posts", value: siteStats?.posts ?? "…" },
            { label: "Published", value: siteStats?.published ?? "…" },
            { label: "Views", value: siteStats ? compactNumber(siteStats.views) : "…" },
            { label: "Open reports", value: siteStats?.openReports ?? "…" },
          ].map((stat) => (
            <div key={stat.label} className="bg-background p-6">
              <p className="font-display text-3xl">{stat.value}</p>
              <p className="mt-1 text-xs uppercase tracking-[0.15em] text-inksoft">{stat.label}</p>
            </div>
          ))}
        </div>

        {statsError && (
          <p role="alert" className="mt-4 text-sm text-destructive">
            Statistics unavailable. Other moderation tools remain accessible.
          </p>
        )}
        <EditorialAdmin posts={posts} />
        <EditorialAnalytics userId={user.id} />
        <NewsletterComposer />
        <h2 className="mt-14 border-b border-line pb-4 font-display text-2xl">
          Newsletter subscribers
        </h2>
        <p className="mt-3 text-sm text-inksoft">
          Latest 100 requests. Manage broadcasts and unsubscribe preferences in Resend.
        </p>
        {subscribersError ? (
          <p role="alert" className="py-4 text-sm text-destructive">
            Subscribers unavailable.
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {subscribers.map((subscriber) => (
              <li
                key={subscriber.email}
                className="flex flex-wrap justify-between gap-2 py-3 text-sm"
              >
                <span className="break-all">{subscriber.email}</span>
                <span>
                  {subscriber.status} · {subscriber.synced_at ? "Synced" : "Not synced"}
                </span>
              </li>
            ))}
          </ul>
        )}
        <a
          href="https://resend.com/broadcasts"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-block text-sm underline-link"
        >
          Manage newsletter broadcasts
        </a>
        <h2 className="mt-14 border-b border-line pb-4 font-display text-2xl">Posts</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-[0.15em] text-inksoft">
                <th className="py-3">Title</th>
                <th>Category</th>
                <th>Status</th>
                <th>Views</th>
                <th>Created</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.id} className="border-t border-line">
                  <td className="max-w-[280px] truncate py-3 pr-4">
                    <Link to="/post/$slug" params={{ slug: post.slug }} className="underline-link">
                      {post.title}
                    </Link>
                  </td>
                  <td className="text-inksoft">{categoryLabel(post.category)}</td>
                  <td>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs ${
                        post.status === "published"
                          ? "bg-ember/10 text-emberdeep"
                          : "bg-muted text-inksoft"
                      }`}
                    >
                      {post.status}
                    </span>
                  </td>
                  <td className="text-inksoft">{compactNumber(post.views)}</td>
                  <td className="text-inksoft">{formatDate(post.created_at)}</td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        setStatus.mutate({
                          id: post.id,
                          status: post.status === "published" ? "draft" : "published",
                        })
                      }
                      className="mr-2 rounded-full border border-line px-3 py-1.5 text-xs hover:bg-muted"
                    >
                      {post.status === "published" ? "Unpublish" : "Publish"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm("Permanently delete this post and its comments?"))
                          removePost.mutate(post.id);
                      }}
                      className="rounded-full border border-line px-3 py-1.5 text-xs text-destructive hover:bg-muted"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="mt-14 border-b border-line pb-4 font-display text-2xl">Recent comments</h2>
        {comments.length === 0 ? (
          <p className="py-6 text-sm text-inksoft">No comments to review.</p>
        ) : (
          <ul className="divide-y divide-line">
            {comments.map((comment) => (
              <li key={comment.id} className="flex items-start gap-4 py-4 text-sm">
                <p className="min-w-0 flex-1 break-words whitespace-pre-wrap">{comment.body}</p>
                <span className="shrink-0 text-xs text-inksoft">
                  {formatDate(comment.created_at)}
                </span>
                <button
                  type="button"
                  disabled={removeComment.isPending}
                  onClick={() => {
                    if (window.confirm("Delete this comment permanently?"))
                      removeComment.mutate(comment.id);
                  }}
                  className="shrink-0 rounded-full border border-line px-3 py-1.5 text-xs text-destructive hover:bg-muted"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}

        <h2 className="mt-14 border-b border-line pb-4 font-display text-2xl">Reports</h2>
        {reportsLoading ? (
          <p className="py-6 text-sm text-inksoft">Loading reports…</p>
        ) : reportsError ? (
          <p role="alert" className="py-6 text-sm text-destructive">
            Reports could not load.
          </p>
        ) : reports.length === 0 ? (
          <p className="py-6 text-sm text-inksoft">No reports. The community is behaving.</p>
        ) : (
          <ul className="divide-y divide-line">
            {reports.map((report) => (
              <li key={report.id} className="flex items-center gap-4 py-4 text-sm">
                <div className="min-w-0 flex-1">
                  <p>{report.reason}</p>
                  <p className="mt-1 break-all text-xs text-inksoft">
                    {report.comment_id
                      ? `Comment: ${report.comment_id}`
                      : `Post: ${report.post_id ?? "Unavailable"}`}
                  </p>
                  {report.post_id && posts.find((post) => post.id === report.post_id) && (
                    <Link
                      to="/post/$slug"
                      params={{ slug: posts.find((post) => post.id === report.post_id)!.slug }}
                      className="text-xs underline-link"
                    >
                      Review article
                    </Link>
                  )}
                </div>
                <span className="text-xs text-inksoft">{formatDate(report.created_at)}</span>
                {report.resolved ? (
                  <span className="text-xs text-inksoft">Resolved</span>
                ) : (
                  <button
                    type="button"
                    disabled={resolveReport.isPending}
                    onClick={() => resolveReport.mutate(report.id)}
                    className="rounded-full border border-line px-3 py-1.5 text-xs hover:bg-muted"
                  >
                    Resolve
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </Container>
    </SiteLayout>
  );
}
