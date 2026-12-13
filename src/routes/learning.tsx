import { createFileRoute } from "@tanstack/react-router";
import { CategoryPage } from "@/components/site/CategoryPage";
import { pageTitle } from "@/lib/seo";

const title = pageTitle("Personal Growth & Book Insights");
const description =
  "Explore lessons from books, education, productivity, practical skills and personal growth, shared by curious writers.";
export const Route = createFileRoute("/learning")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://thefounderblogs.com/learning" }],
    meta: [
      { title: title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: "https://thefounderblogs.com/learning" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
  }),
  component: () => <CategoryPage slug="learning" />,
});
