import { createFileRoute } from "@tanstack/react-router";
import { CategoryPage } from "@/components/site/CategoryPage";
import { loadPublicCategory } from "@/lib/public-category.functions";
import { pageTitle } from "@/lib/seo";

const title = pageTitle("Inspiring People & Life Stories");
const description =
  "Discover biographies and lessons from entrepreneurs, scientists, artists, innovators and unsung heroes.";
export const Route = createFileRoute("/people")({
  loader: () => loadPublicCategory({ data: "people" }),
  head: ({ loaderData }) => ({
    links: [{ rel: "canonical", href: "https://thefounderblogs.com/people" }],
    meta: [
      ...(loaderData?.active === false ? [{ name: "robots", content: "noindex,follow" }] : []),
      { title: title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: "https://thefounderblogs.com/people" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
  }),
  component: CategoryRoute,
});

function CategoryRoute() {
  return <CategoryPage slug="people" initialPosts={Route.useLoaderData().posts} />;
}
