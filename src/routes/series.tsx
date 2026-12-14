import { createFileRoute, Link } from "@tanstack/react-router";
import { InformationPage, informationHead } from "@/components/site/InformationPage";
import { formatDate } from "@/lib/format";
import { loadPublicSeries, type SeriesArticle } from "@/lib/public-series.functions";

export const Route = createFileRoute("/series")({
  head: () =>
    informationHead(
      "Article series",
      "Discover connected stories and read each published chapter in order on The Founder Blogs.",
      "/series",
    ),
  loader: () => loadPublicSeries(),
  component: SeriesPage,
});

function SeriesPage() {
  const articles = Route.useLoaderData();
  const groups = new Map<string, SeriesArticle[]>();
  for (const article of articles ?? []) {
    if (!article.series_title || !article.series_part) continue;
    const key = JSON.stringify([article.author_id, article.series_title.toLowerCase()]);
    const group = groups.get(key) ?? [];
    group.push(article);
    groups.set(key, group);
  }
  return (
    <InformationPage
      eyebrow="Keep reading"
      title="Stories that continue."
      description="Explore our article series, discover new perspectives and read published chapters in order."
    >
      {articles === null ? (
        <p role="alert" className="text-sm text-inksoft">
          Series are temporarily unavailable. Please try again later.
        </p>
      ) : groups.size === 0 ? (
        <p className="text-sm text-inksoft">New series are coming soon.</p>
      ) : (
        <div className="grid gap-6">
          {Array.from(groups.entries()).map(([key, entries]) => {
            const ordered = [...entries].sort((a, b) => a.series_part - b.series_part);
            const first = ordered[0]!;
            return (
              <section key={key} className="rounded-2xl border border-line bg-card p-6 sm:p-8">
                <p className="text-xs uppercase tracking-widest text-ember">Article series</p>
                <h2 className="mt-2 font-display text-3xl">{first.series_title}</h2>
                <ol className="mt-5 divide-y divide-line">
                  {ordered.map((article) => (
                    <li key={article.id} className="py-4">
                      <Link
                        to="/post/$slug"
                        params={{ slug: article.slug }}
                        className="font-medium underline-link"
                      >
                        Part {article.series_part} · {article.title}
                      </Link>
                      <p className="mt-1 text-xs text-inksoft">
                        {formatDate(article.published_at ?? article.created_at)}
                      </p>
                    </li>
                  ))}
                </ol>
              </section>
            );
          })}
        </div>
      )}
      {articles && articles.length >= 500 && (
        <p className="mt-6 text-sm text-inksoft">Showing the latest 500 series articles.</p>
      )}
      <Link to="/search" className="mt-8 inline-block text-sm underline-link">
        Explore all articles
      </Link>
    </InformationPage>
  );
}
