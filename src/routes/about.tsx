import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { AboutSection } from "@/components/site/AboutSection";
import { Container, SiteLayout } from "@/components/site/SiteLayout";
import { CATEGORIES } from "@/lib/categories";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — The Founder" },
      { name: "description", content: "Meet The Founder, a writing community for stories, ideas, creativity and personal growth." },
    ],
    links: [{ rel: "canonical", href: "https://thefounderblogs.com/about" }],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <SiteLayout>
      <Container className="py-20 sm:py-28">
        <p className="text-xs uppercase tracking-[0.22em] text-ember">The Founder / About us</p>
        <h1 className="mt-6 max-w-[17ch] font-display text-5xl leading-[1.08] tracking-tight sm:text-7xl">
          Every journey deserves a place to begin.
        </h1>
        <p className="mt-7 max-w-[58ch] text-xl leading-relaxed text-inksoft">
          Everyone is creating something. The Founder brings together people who want to write, learn, explore ideas and document the work of becoming.
        </p>
        <Link to="/write" className="mt-8 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm text-background hover:opacity-90">
          Start writing <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </Container>
      <AboutSection />
      <Container className="py-16">
        <h2 className="font-display text-3xl">Seven ways to share your world.</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((category) => (
            <Link key={category.slug} to={category.path} className="rounded-2xl border border-line p-6 transition-colors hover:bg-card">
              <span className="text-xs text-ember">{category.index}</span>
              <h3 className="mt-3 font-display text-xl">{category.label}</h3>
              <p className="mt-2 text-sm leading-relaxed text-inksoft">{category.tagline}</p>
            </Link>
          ))}
        </div>
      </Container>
    </SiteLayout>
  );
}
