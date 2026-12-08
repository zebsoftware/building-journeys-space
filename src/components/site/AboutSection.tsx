import { Link } from "@tanstack/react-router";
import { ArrowUpRight, BookOpen, Compass, Feather } from "lucide-react";
import { Container } from "@/components/site/SiteLayout";

const values = [
  { Icon: Feather, title: "Write honestly", text: "Share the unfinished work, small victories and lessons that matter." },
  { Icon: Compass, title: "Stay curious", text: "Explore different perspectives and discover what others are building." },
  { Icon: BookOpen, title: "Grow together", text: "Make room for thoughtful conversations and meaningful progress." },
];

export function AboutSection() {
  return (
    <section id="about" aria-labelledby="about-title" className="border-b border-line bg-card">
      <Container className="py-16 sm:py-24">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-end">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-ember">01 / Our purpose</p>
            <h2 id="about-title" className="mt-5 max-w-[15ch] font-display text-4xl leading-tight tracking-tight sm:text-5xl">
              Not just for founders. For everyone becoming.
            </h2>
          </div>
          <div>
            <p className="max-w-[56ch] text-lg leading-relaxed text-inksoft">
              The Founder is an independent writing community for the process, not just the finish line. You don't need a company or a perfect story to belong here.
            </p>
            <Link to="/about" className="mt-6 inline-flex items-center gap-2 rounded-full border border-line px-5 py-3 text-sm font-medium transition-colors hover:bg-muted">
              Get to know us <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </div>
        <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-3">
          {values.map(({ Icon, title, text }) => (
            <div key={title} className="bg-background p-7">
              <Icon aria-hidden="true" className="size-6 text-ember" />
              <h3 className="mt-6 font-display text-xl">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-inksoft">{text}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
