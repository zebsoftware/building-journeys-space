import { createFileRoute } from "@tanstack/react-router";
import { CategoryPage } from "@/components/site/CategoryPage";
import { loadPublicCategory } from "@/lib/public-category.functions";
import { pageTitle } from "@/lib/seo";

const title = pageTitle("Ideas & Perspectives");
const description =
  "Thought-provoking ideas, philosophy, human behaviour, societal questions and different ways of understanding the world.";
export const Route = createFileRoute("/ideas")({
  loader: () => loadPublicCategory({ data: "ideas" }),
  head: ({ loaderData }) => ({
    links: [{ rel: "canonical", href: "https://thefounderblogs.com/ideas" }],
    meta: [
      ...(loaderData?.active === false ? [{ name: "robots", content: "noindex,follow" }] : []),
      { title: title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: "https://thefounderblogs.com/ideas" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
  }),
  component: CategoryRoute,
});

function CategoryRoute() {
  return <CategoryPage slug="ideas" initialPosts={Route.useLoaderData().posts} />;
}
