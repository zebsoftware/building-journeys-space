import { createFileRoute } from "@tanstack/react-router";
import { CategoryPage } from "@/components/site/CategoryPage";
import { CATEGORY_BY_SLUG } from "@/lib/categories";

const meta = CATEGORY_BY_SLUG.learning;
export const Route = createFileRoute("/learning")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://thefounderblogs.com/learning" }],
    meta: [
      { title: `${meta.label} — The Founder` },
      { name: "description", content: meta.blurb },
      { property: "og:title", content: `${meta.label} — The Founder` },
      { property: "og:description", content: meta.blurb },
    ],
  }),
  component: () => <CategoryPage slug="learning" />,
});
