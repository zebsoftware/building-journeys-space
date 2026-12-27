import { createFileRoute, Link } from "@tanstack/react-router";
import { useInfiniteQuery, type InfiniteData } from "@tanstack/react-query";
import { Search as SearchIcon } from "lucide-react";
import { useEffect, useState } from "react";

import { Container, SiteLayout } from "@/components/site/SiteLayout";
import { PostRowItem } from "@/components/site/PostCard";
import type { CategorySlug } from "@/lib/categories";
import { useEditorialCategories } from "@/lib/editorial";
import { fetchPosts, type PostSummary } from "@/lib/posts";

export const Route = createFileRoute("/search")({
  validateSearch: (search: Record<string, unknown>): { tag?: string } => {
    const tag = search["tag"];
    return typeof tag === "string" && /^[\p{L}\p{N} &.-]{1,120}$/u.test(tag.trim())
      ? { tag: tag.trim() }
      : {};
  },
  head: () => ({
    meta: [
      { name: "robots", content: "noindex,follow" },
      { title: "Search — The Founder" },
      {
        name: "description",
        content: "Explore stories, learning, ideas and people on The Founder.",
      },
      { property: "og:title", content: "Search — The Founder" },
      { property: "og:description", content: "Find the writing you're looking for." },
    ],
  }),
  component: SearchPage,
});

function SearchPage() {
  const { tag } = Route.useSearch();
  const categories = useEditorialCategories();
  const slugs = categories.map((item) => item.slug);
  const [term, setTerm] = useState("");
  const [debounced, setDebounced] = useState("");
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(term), 300);
    return () => window.clearTimeout(timer);
  }, [term]);
  const [selectedCategory, setCategory] = useState<CategorySlug | "all">("all");
  const category =
    selectedCategory !== "all" && slugs.includes(selectedCategory) ? selectedCategory : "all";

  const { data, isFetching, isError, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteQuery<
      PostSummary[],
      Error,
      InfiniteData<PostSummary[], number>,
      readonly ["search", string, CategorySlug | "all", string, string],
      number
    >({
      queryKey: ["search", debounced, category, slugs.join(","), tag ?? ""],
      initialPageParam: 0,
      getNextPageParam: (last, pages) => (last.length === 30 ? pages.length * 30 : undefined),
      queryFn: ({ pageParam }) =>
        fetchPosts({
          limit: 30,
          offset: pageParam,
          search: debounced,
          ...(tag ? { tag } : {}),
          ...(category === "all" ? { categories: slugs } : { category }),
        }),
    });

  const posts = Array.from(
    new Map((data?.pages.flat() ?? []).map((post) => [post.id, post])).values(),
  );

  return (
    <SiteLayout>
      <section className="border-b border-line bg-card">
        <Container className="py-14">
          <h1 className="font-display text-4xl tracking-tight">Search</h1>
          {tag && (
            <p className="mt-4 text-sm text-inksoft">
              Topic: <strong>#{tag}</strong>{" "}
              <Link to="/search" search={{}} className="ml-2 underline-link">
                Clear topic
              </Link>
            </p>
          )}
          <div className="mt-6 flex items-center gap-3 rounded-full border border-line bg-background px-5 py-3">
            <SearchIcon className="size-4 text-inksoft" />
            <input
              aria-label="Search articles"
              maxLength={120}
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              placeholder="Search titles, subtitles and writing…"
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={category === "all"}
              onClick={() => setCategory("all")}
              className={`rounded-full px-4 py-2 text-sm transition-colors ${
                category === "all" ? "bg-ink text-background" : "text-inksoft hover:bg-muted"
              }`}
            >
              All categories
            </button>
            {categories.map((item) => (
              <button
                key={item.slug}
                type="button"
                aria-pressed={category === item.slug}
                onClick={() => setCategory(item.slug)}
                className={`rounded-full px-4 py-2 text-sm transition-colors ${
                  category === item.slug ? "bg-ink text-background" : "text-inksoft hover:bg-muted"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </Container>
      </section>

      <Container className="py-12">
        {(isFetching && !data) || term !== debounced ? (
          <p role="status" className="py-12 text-sm text-inksoft">
            Searching…
          </p>
        ) : isError ? (
          <p role="alert" className="py-12 text-sm text-inksoft">
            Search could not load. Please retry.
          </p>
        ) : posts.length === 0 ? (
          <p role="status" className="py-12 text-sm text-inksoft">
            No posts matched that search.
          </p>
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
