import { createFileRoute } from "@tanstack/react-router";
import { CategoryPage } from "@/components/site/CategoryPage";
import { loadPublicCategory } from "@/lib/public-category.functions";
import { pageTitle } from "@/lib/seo";

const title = pageTitle("Real-Life Stories & University Life");
const description =
  "Read personal stories about university life, friendship, relationships and the experiences that shape us. Share your own perspective.";
export const Route = createFileRoute("/stories")({
  loader: () => loadPublicCategory({ data: "stories" }),
  head: ({ loaderData }) => ({
    links: [{ rel: "canonical", href: "https://thefounderblogs.com/stories" }],
    meta: [
      ...(loaderData?.active === false ? [{ name: "robots", content: "noindex,follow" }] : []),
      { title: title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: "https://thefounderblogs.com/stories" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
  }),
  component: CategoryRoute,
});

function CategoryRoute() {
  return <CategoryPage slug="stories" initialPosts={Route.useLoaderData().posts} />;
}
