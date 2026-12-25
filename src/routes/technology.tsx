import { createFileRoute } from "@tanstack/react-router";
import { CategoryPage } from "@/components/site/CategoryPage";
import { CATEGORY_BY_SLUG } from "@/lib/categories";

const meta = CATEGORY_BY_SLUG.technology;
export const Route = createFileRoute("/technology")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://thefounderblogs.com/technology" }],
    meta: [
      { title: `${meta.label} — The Founder` },
      { name: "description", content: meta.blurb },
      { property: "og:title", content: `${meta.label} — The Founder` },
      { property: "og:description", content: meta.blurb },
    ],
  }),
  component: () => <CategoryPage slug="technology" />,
});
