import { Link } from "@tanstack/react-router";
import { Container, SiteLayout } from "@/components/site/SiteLayout";

export type PolicySection = { id: string; title: string; paragraphs: string[] };

export function PolicyLayout({ title, intro, sections, kind }: { title: string; intro: string; sections: PolicySection[]; kind: "privacy" | "terms" }) {
  return (
    <SiteLayout>
      <section className="border-b border-line bg-card">
        <Container className="py-16 sm:py-20">
          <p className="text-xs uppercase tracking-[0.22em] text-ember">The Founder / Trust & transparency</p>
          <h1 className="mt-4 font-display text-5xl tracking-tight sm:text-6xl">{title}</h1>
          <p className="mt-5 max-w-[62ch] text-lg leading-relaxed text-inksoft">{intro}</p>
          <p className="mt-4 text-sm text-inksoft">Version 1.0 · December 9, 2026</p>
        </Container>
      </section>
      <Container className="grid gap-12 py-12 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside>
          <nav aria-label="On this page" className="rounded-2xl border border-line p-5 lg:sticky lg:top-24">
            <p className="mb-4 text-xs font-medium uppercase tracking-widest text-ember">On this page</p>
            {sections.map((section) => (
              <a key={section.id} href={`#${section.id}`} className="block py-2 text-sm text-inksoft hover:text-foreground">{section.title}</a>
            ))}
          </nav>
        </aside>
        <article className="max-w-[760px]">
          {sections.map((section, index) => (
            <section key={section.id} id={section.id} className="scroll-mt-28 border-b border-line pb-8 pt-8 first:pt-0">
              <p className="text-xs text-ember">{String(index + 1).padStart(2, "0")}</p>
              <h2 className="mt-2 font-display text-2xl tracking-tight">{section.title}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className="mt-4 leading-relaxed text-inksoft">{paragraph}</p>
              ))}
            </section>
          ))}
          <div className="mt-8 flex flex-wrap gap-4 text-sm">
            <Link to="/about" className="underline-link">About The Founder</Link>
            <Link to={kind === "privacy" ? "/terms" : "/privacy"} className="underline-link">
              {kind === "privacy" ? "Terms of Service" : "Privacy Policy"}
            </Link>
          </div>
        </article>
      </Container>
    </SiteLayout>
  );
}
