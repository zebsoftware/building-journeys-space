import { createFileRoute } from "@tanstack/react-router";
import { CategoryPage } from "@/components/site/CategoryPage";
import { loadPublicCategory } from "@/lib/public-category.functions";
import { CATEGORY_BY_SLUG } from "@/lib/categories";

const meta = CATEGORY_BY_SLUG.journeys;
export const Route = createFileRoute("/journeys")({
  loader: () => loadPublicCategory({ data: "journeys" }),
  head: ({ loaderData }) => ({
    links: [{ rel: "canonical", href: "https://thefounderblogs.com/journeys" }],
    meta: [
      ...(loaderData?.active === false ? [{ name: "robots", content: "noindex,follow" }] : []),
      { title: `${meta.label} — The Founder` },
      { name: "description", content: meta.blurb },
      { property: "og:title", content: `${meta.label} — The Founder` },
      { property: "og:description", content: meta.blurb },
    ],
  }),
  component: CategoryRoute,
});

function CategoryRoute() {
  return <CategoryPage slug="journeys" initialPosts={Route.useLoaderData().posts} />;
}
