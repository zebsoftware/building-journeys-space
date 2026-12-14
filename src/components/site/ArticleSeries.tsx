import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import type { PostRow } from "@/lib/posts";

export function ArticleSeries({ post }: { post: PostRow }) {
  const { data, isError } = useQuery({
    queryKey: ["article-series", post.author_id, post.series_title],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("posts")
        .select("id,slug,title,series_part")
        .eq("author_id", post.author_id)
        .eq("series_title", post.series_title ?? "")
        .eq("status", "published")
        .order("series_part")
        .limit(1000);
      if (error) throw error;
      return data ?? [];
    },
  });
  const position = data?.findIndex((item) => item.id === post.id) ?? -1;
  const previous = position > 0 ? data?.[position - 1] : undefined;
  const next = position >= 0 ? data?.[position + 1] : undefined;
  return (
    <section
      aria-label="Article series"
      className="mt-10 rounded-xl border border-line bg-card p-5"
    >
      <p className="text-xs uppercase tracking-widest text-ember">Article series</p>
      <h2 className="mt-2 font-display text-2xl">{post.series_title}</h2>
      <p className="mt-2 text-sm text-inksoft">Part {post.series_part}</p>
      <Link to="/series" className="mt-2 inline-block text-sm underline-link">
        Explore all series
      </Link>
      {isError && <p className="mt-3 text-sm text-inksoft">Series could not load.</p>}
      <ol className="mt-4 divide-y divide-line">
        {data?.map((item) => (
          <li key={item.id} className="py-3 text-sm">
            {item.id === post.id ? (
              <span aria-current="page" className="font-medium">
                {item.series_part}. {item.title} · Reading now
              </span>
            ) : (
              <Link to="/post/$slug" params={{ slug: item.slug }} className="underline-link">
                {item.series_part}. {item.title}
              </Link>
            )}
          </li>
        ))}
      </ol>
      <nav aria-label="Series navigation" className="mt-4 flex flex-wrap justify-between gap-3">
        {previous && (
          <Link
            to="/post/$slug"
            params={{ slug: previous.slug }}
            className="underline-link text-sm"
          >
            ← Previous part
          </Link>
        )}
        {next && (
          <Link to="/post/$slug" params={{ slug: next.slug }} className="underline-link text-sm">
            Next part →
          </Link>
        )}
      </nav>
    </section>
  );
}
