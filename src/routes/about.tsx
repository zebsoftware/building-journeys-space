import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { AboutSection } from "@/components/site/AboutSection";
import { Container, SiteLayout } from "@/components/site/SiteLayout";
import { CATEGORIES } from "@/lib/categories";

export const Route = createFileRoute("/about")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://thefounderblogs.com/about" }],
    meta: [
      { title: "About — The Founder" },
      { name: "description", content: "Meet The Founder, a community for stories, creativity, learning and meaningful journeys." },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <SiteLayout>
      <Container className="py-20 sm:py-28">
        <p className="text-xs uppercase tracking-[0.22em] text-ember">About The Founder</p>
        <h1 className="mt-6 max-w-[18ch] font-display text-5xl tracking-tight sm:text-7xl">Everyone is creating something.</h1>
        <p className="mt-6 max-w-[60ch] text-lg leading-relaxed text-inksoft">A place to document who you are, what you are making and what you are learning along the way. We believe the process matters as much as the outcome.</p>
        <Link to="/write" className="mt-8 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm text-background">Share your story <ArrowRight className="size-4" /></Link>
      </Container>
      <AboutSection />
      <Container className="py-16">
        <h2 className="font-display text-3xl">Seven ways to share your world.</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((category) => (
            <Link key={category.slug} to={category.path} className="rounded-xl border border-line p-5 transition-colors hover:bg-card">
              <p className="text-xs text-ember">{category.index}</p>
              <h3 className="mt-3 font-display text-xl">{category.label}</h3>
              <p className="mt-2 text-sm leading-relaxed text-inksoft">{category.blurb}</p>
            </Link>
          ))}
        </div>
      </Container>
    </SiteLayout>
  );
}
