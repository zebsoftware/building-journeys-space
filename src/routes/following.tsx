import { createFileRoute, Link } from "@tanstack/react-router";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Container, SiteLayout } from "@/components/site/SiteLayout";
import { PostRowItem } from "@/components/site/PostCard";
import { useAuth } from "@/hooks/useAuth";
import { fetchFollowingPage } from "@/lib/following-feed";

export const Route = createFileRoute("/following")({
  head: () => ({
    meta: [
      { title: "Following — The Founder" },
      { name: "description", content: "A personal reading feed from the writers you follow." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: FollowingPage,
});

function FollowingPage() {
  const { user, loading } = useAuth();
  const feed = useInfiniteQuery({
    queryKey: ["following-feed", user?.id ?? null],
    queryFn: ({ pageParam }) => fetchFollowingPage(pageParam),
    initialPageParam: 0,
    getNextPageParam: (last) => last.nextOffset,
    enabled: Boolean(user) && !loading,
  });
  const posts = Array.from(
    new Map(
      (feed.data?.pages.flatMap((page) => page.posts) ?? []).map((post) => [post.id, post]),
    ).values(),
  );

  return (
    <SiteLayout>
      <section className="border-b border-line bg-card">
        <Container className="py-14">
          <p className="text-xs uppercase tracking-[0.2em] text-ember">Your reading space</p>
          <h1 className="mt-3 font-display text-4xl tracking-tight sm:text-5xl">Following</h1>
          <p className="mt-4 max-w-[56ch] text-sm leading-relaxed text-inksoft">
            Keep up with the people whose stories, ideas and journeys matter to you.
          </p>
          <nav aria-label="Reading feeds" className="mt-6 flex flex-wrap gap-3">
            <Link to="/" className="rounded-full border border-line px-4 py-2 text-sm">
              Discover
            </Link>
            <Link
              to="/following"
              aria-current="page"
              className="rounded-full bg-ink px-4 py-2 text-sm text-background"
            >
              Following
            </Link>
          </nav>
        </Container>
      </section>
      <Container className="py-12">
        {loading ? (
          <p className="text-sm text-inksoft">Loading your feed…</p>
        ) : !user ? (
          <div className="rounded-2xl border border-line bg-card p-8">
            <h2 className="font-display text-2xl">Make reading personal.</h2>
            <p className="mt-3 text-sm text-inksoft">
              Sign in to follow writers and see their latest work here.
            </p>
            <Link
              to="/auth"
              className="mt-5 inline-block rounded-full bg-ink px-5 py-2.5 text-sm text-background"
            >
              Sign in
            </Link>
          </div>
        ) : feed.isPending ? (
          <p className="text-sm text-inksoft">Loading your feed…</p>
        ) : feed.isError && !posts.length ? (
          <div role="alert" className="text-sm text-inksoft">
            Your feed could not load.{" "}
            <button type="button" className="underline-link" onClick={() => void feed.refetch()}>
              Try again
            </button>
          </div>
        ) : !posts.length && !feed.hasNextPage ? (
          <div className="rounded-2xl border border-line bg-card p-8">
            <h2 className="font-display text-2xl">Your feed is waiting for stories.</h2>
            <p className="mt-3 text-sm text-inksoft">
              Follow writers you discover to see their published articles here.
            </p>
            <Link
              to="/search"
              className="mt-5 inline-block rounded-full bg-ink px-5 py-2.5 text-sm text-background"
            >
              Discover writing
            </Link>
          </div>
        ) : (
          <div className="grid gap-x-12 md:grid-cols-2">
            {posts.map((post) => (
              <PostRowItem key={post.id} post={post} />
            ))}
          </div>
        )}
        {user && feed.hasNextPage && (
          <div className="mt-8 text-center">
            <button
              type="button"
              disabled={feed.isFetchingNextPage}
              onClick={() => void feed.fetchNextPage()}
              className="rounded-full border border-line px-6 py-3 text-sm disabled:opacity-50"
            >
              {feed.isFetchingNextPage
                ? "Loading…"
                : feed.isFetchNextPageError
                  ? "Retry loading more"
                  : "Load more"}
            </button>
          </div>
        )}
      </Container>
    </SiteLayout>
  );
}
