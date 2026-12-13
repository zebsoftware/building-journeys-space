import { createFileRoute } from "@tanstack/react-router";
import { CategoryPage } from "@/components/site/CategoryPage";
import { pageTitle } from "@/lib/seo";

const title = pageTitle("Ideas, Technology & Perspectives");
const description =
  "Explore thoughtful opinions, what-if questions, technology, philosophy and fresh perspectives on the world around us.";
export const Route = createFileRoute("/ideas")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://thefounderblogs.com/ideas" }],
    meta: [
      { title: title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: "https://thefounderblogs.com/ideas" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
  }),
  component: () => <CategoryPage slug="ideas" />,
});
