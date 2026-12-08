import { Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Compass, Sparkles } from "lucide-react";
import { Container } from "@/components/site/SiteLayout";

const values = [
  { title: "Write honestly", description: "Share the real story, including the unfinished parts.", Icon: BookOpen },
  { title: "Grow together", description: "Learn from experiences, perspectives and everyday progress.", Icon: Compass },
  { title: "Create freely", description: "Make space for ideas, art and the work that matters to you.", Icon: Sparkles },
];

export function AboutSection() {
  return (
    <section id="about" aria-labelledby="about-heading" className="border-y border-line bg-card">
      <Container className="py-16 sm:py-24">
        <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-end">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-ember">01 / Our purpose</p>
            <h2 id="about-heading" className="mt-5 max-w-[15ch] font-display text-4xl leading-tight tracking-tight sm:text-6xl">
              Not just for founders. For everyone becoming.
            </h2>
          </div>
          <div className="max-w-[52ch] space-y-5 leading-relaxed text-inksoft">
            <p>The Founder is an independent space for stories, ideas and the honest middle of creative work. You don't need a company, a following or a finished success story to belong.</p>
            <p>From a first lesson to a lifelong ambition, every meaningful journey deserves room to be shared.</p>
            <Link to="/about" className="inline-flex items-center gap-2 text-sm font-medium text-foreground underline-link">
              Discover our story <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {values.map(({ title, description, Icon }) => (
            <div key={title} className="rounded-2xl border border-line bg-background p-6">
              <Icon className="size-6 text-ember" aria-hidden="true" />
              <h3 className="mt-6 font-display text-2xl">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-inksoft">{description}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
