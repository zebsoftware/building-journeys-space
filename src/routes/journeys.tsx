import { useInfiniteQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Container, SiteLayout } from "@/components/site/SiteLayout";
import { useAuth } from "@/hooks/useAuth";
import { discoverJourneys, fetchFollowedJourneys, type Journey } from "@/lib/journeys";
import { categoryLabel } from "@/lib/categories";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CategoryPage } from "@/components/site/CategoryPage";
import { CATEGORY_BY_SLUG } from "@/lib/categories";

const meta = CATEGORY_BY_SLUG.journeys;
export const Route = createFileRoute("/journeys")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://thefounderblogs.com/journeys" }],
    meta: [
      { title: `${meta.label} — The Founder` },
      { name: "description", content: meta.blurb },
      { property: "og:title", content: `${meta.label} — The Founder` },
      { property: "og:description", content: meta.blurb },
    ],
  }),
  component: JourneysPage,
});

function JourneysPage() {
  const { user, loading } = useAuth();
  const [tab, setTab] = useState<"discover" | "following" | "articles">("discover");
  const publicQuery = useInfiniteQuery({
    queryKey: ["journeys", "discover"],
    queryFn: ({ pageParam }) => discoverJourneys(pageParam),
    initialPageParam: 0,
    getNextPageParam: (last, pages) => (last.length === 20 ? pages.length * 20 : undefined),
    enabled: tab === "discover",
  });
  const followingQuery = useInfiniteQuery({
    queryKey: ["followed-journeys", user?.id],
    queryFn: ({ pageParam }) => fetchFollowedJourneys(user!.id, pageParam),
    initialPageParam: 0,
    getNextPageParam: (last, pages) => (last.next ? pages.length * 20 : undefined),
    enabled: tab === "following" && !loading && Boolean(user),
  });
  const query = tab === "discover" ? publicQuery : followingQuery;
  const items =
    tab === "discover"
      ? (publicQuery.data?.pages.flat() ?? [])
      : (followingQuery.data?.pages.flatMap((page) => page.journeys) ?? []);
  return (
    <>
      <SiteLayout>
        <Container className="py-12">
          <p className="text-xs uppercase tracking-widest text-ember">Founder journeys</p>
          <h1 className="mt-3 font-display text-5xl">Everyone is building something.</h1>
          <p className="mt-4 max-w-xl text-inksoft">
            Explore the work in progress, follow the people behind it and start documenting your own
            journey.
          </p>
          <Link
            to="/my-journeys"
            className="mt-6 inline-block rounded-full bg-ink px-5 py-3 text-background"
          >
            My journeys
          </Link>
          <div className="mt-8 flex flex-wrap gap-3">
            {(["discover", "following", "articles"] as const).map((value) => (
              <button
                key={value}
                aria-pressed={tab === value}
                onClick={() => setTab(value)}
                className={
                  "rounded-full border border-line px-5 py-2 capitalize " +
                  (tab === value ? "bg-ink text-background" : "")
                }
              >
                {value}
              </button>
            ))}
          </div>
          {tab !== "articles" &&
            (tab === "following" && loading ? (
              <p className="mt-6">Loading…</p>
            ) : tab === "following" && !user ? (
              <p className="mt-6">
                <Link to="/auth" className="underline-link">
                  Sign in
                </Link>{" "}
                to follow journeys.
              </p>
            ) : query.isPending ? (
              <p className="mt-6">Loading journeys…</p>
            ) : query.isError && !items.length ? (
              <p role="alert" className="mt-6">
                Unable to load journeys. <button onClick={() => void query.refetch()}>Retry</button>
              </p>
            ) : (
              <>
                <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {items.map((journey) => (
                    <JourneyCard key={journey.id} journey={journey} />
                  ))}
                </div>
                {!items.length && <p className="mt-6 text-inksoft">No journeys to show yet.</p>}
                {query.hasNextPage && (
                  <button
                    className="mt-6 rounded-full border border-line px-5 py-2"
                    disabled={query.isFetchingNextPage}
                    onClick={() => void query.fetchNextPage()}
                  >
                    Load more
                  </button>
                )}
              </>
            ))}
        </Container>
      </SiteLayout>
      {tab === "articles" && <CategoryPage slug="journeys" />}
    </>
  );
}

function JourneyCard({ journey }: { journey: Journey }) {
  return (
    <Link
      to="/journey/$slug"
      params={{ slug: journey.slug }}
      className="block rounded-2xl border border-line bg-card p-6 transition-colors hover:bg-muted"
    >
      <p className="text-xs uppercase tracking-widest text-ember">
        {categoryLabel(journey.category)}
      </p>
      <h2 className="mt-3 break-words font-display text-2xl">{journey.title}</h2>
      <p className="mt-2 text-xs capitalize text-inksoft">
        {journey.status} · Started {journey.start_date}
      </p>
      <p className="mt-4 line-clamp-3 break-words text-sm">{journey.description || journey.goal}</p>
    </Link>
  );
}
