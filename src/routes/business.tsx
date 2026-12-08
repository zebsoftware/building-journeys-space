import { createFileRoute } from "@tanstack/react-router";
import { CategoryPage } from "@/components/site/CategoryPage";
import { CATEGORY_BY_SLUG } from "@/lib/categories";

const meta = CATEGORY_BY_SLUG.business;
export const Route = createFileRoute("/business")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://thefounderblogs.com/business" }],
    meta: [
      { title: `${meta.label} — The Founder` },
      { name: "description", content: meta.blurb },
      { property: "og:title", content: `${meta.label} — The Founder` },
      { property: "og:description", content: meta.blurb },
    ],
  }),
  component: () => <CategoryPage slug="business" />,
});
