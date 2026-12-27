import { useInfiniteQuery } from "@tanstack/react-query";
import { useState } from "react";

import { Container, SiteLayout } from "@/components/site/SiteLayout";
import { CreativityCard, JourneyCard, PostRowItem } from "@/components/site/PostCard";
import { CATEGORY_BY_SLUG, LAUNCH_CATEGORIES, type CategorySlug } from "@/lib/categories";
import { fetchPosts, type PostSummary, type Sort } from "@/lib/posts";

const SORTS: { key: Sort; label: string }[] = [
  { key: "latest", label: "Latest" },
  { key: "popular", label: "Most liked" },
  { key: "discussed", label: "Most discussed" },
];

export function CategoryPage({
  slug,
  initialPosts,
}: {
  slug: CategorySlug;
  initialPosts?: PostSummary[] | null;
}) {
  const meta =
    LAUNCH_CATEGORIES.find((category) => category.slug === slug) ?? CATEGORY_BY_SLUG[slug];
  const [sort, setSort] = useState<Sort>("latest");
  const [topic, setTopic] = useState("");

  const { data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: ["posts", slug, sort, topic],
      initialPageParam: 0,
      initialData:
        sort === "latest" && !topic && initialPosts
          ? { pages: [initialPosts], pageParams: [0] }
          : undefined,
      queryFn: ({ pageParam }) =>
        fetchPosts({ category: slug, sort, search: topic, limit: 30, offset: pageParam }),
      getNextPageParam: (last, pages) => (last.length === 30 ? pages.length * 30 : undefined),
    });

  const posts = Array.from(
    new Map((data?.pages.flat() ?? []).map((post) => [post.id, post])).values(),
  );

  return (
    <SiteLayout>
      <section className="border-b border-line bg-card">
        <Container className="py-16">
          <p className="font-display text-sm text-ember">{meta.index}</p>
          <h1 className="mt-4 font-display text-5xl tracking-tight">{meta.label}</h1>
          <p className="mt-4 max-w-[58ch] text-lg leading-relaxed text-inksoft">{meta.blurb}</p>
          <div className="mt-6 flex flex-wrap gap-2" aria-label="Suggested topics">
            {["", ...meta.topics].map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={topic === item}
                onClick={() => setTopic(item)}
                className={`rounded-full border border-line px-3 py-1 text-xs transition-colors ${
                  topic === item ? "bg-ink text-background" : "text-inksoft hover:bg-muted"
                }`}
              >
                {item || "All topics"}
              </button>
            ))}
          </div>
        </Container>
      </section>

      <Container className="py-12">
        <div className="mb-8 flex flex-wrap items-center gap-2 border-b border-line pb-4">
          {SORTS.map((option) => (
            <button
              key={option.key}
              type="button"
              aria-pressed={sort === option.key}
              onClick={() => setSort(option.key)}
              className={`rounded-full px-4 py-2 text-sm transition-colors ${
                sort === option.key ? "bg-ink text-background" : "text-inksoft hover:bg-muted"
              }`}
            >
              {option.label}
            </button>
          ))}
          <span role="status" className="ml-auto text-sm text-inksoft">
            {posts.length} shown
          </span>
        </div>

        {isLoading ? (
          <p className="py-16 text-center text-sm text-inksoft">Loading…</p>
        ) : isError ? (
          <p role="alert" className="py-16 text-center text-sm text-inksoft">
            Could not load posts. Please refresh.
          </p>
        ) : posts.length === 0 ? (
          <p className="py-16 text-center text-sm text-inksoft">
            {topic
              ? "No articles match this topic yet."
              : "Nothing here yet — this could be your story."}
          </p>
        ) : slug === "creativity" ? (
          <div className="columns-1 gap-6 sm:columns-2 lg:columns-3">
            {posts.map((post) => (
              <CreativityCard key={post.id} post={post} />
            ))}
          </div>
        ) : slug === "journeys" ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <JourneyCard key={post.id} post={post} />
            ))}
          </div>
        ) : (
          <div className="grid gap-x-12 md:grid-cols-2">
            {posts.map((post) => (
              <PostRowItem key={post.id} post={post} />
            ))}
          </div>
        )}
        {hasNextPage && (
          <div className="mt-8 text-center">
            <button
              type="button"
              disabled={isFetchingNextPage}
              onClick={() => void fetchNextPage()}
              className="rounded-full border border-line px-6 py-3 text-sm disabled:opacity-50"
            >
              {isFetchingNextPage ? "Loading…" : "Load more"}
            </button>
          </div>
        )}
      </Container>
    </SiteLayout>
  );
}
