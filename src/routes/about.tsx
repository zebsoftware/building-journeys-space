import { createFileRoute, Link } from "@tanstack/react-router";
import { InformationPage, informationHead } from "@/components/site/InformationPage";

export const Route = createFileRoute("/about")({
  head: () =>
    informationHead(
      "About",
      "An independent publication and community for curious minds.",
      "/about",
    ),
  component: AboutPage,
});

function AboutPage() {
  return (
    <InformationPage
      eyebrow="Our story"
      title="Everyone has a story worth sharing."
      description="The Founder is an independent writing community for people who are learning, making, questioning and finding their way. You don't need to be a company founder to belong here."
    >
      <div className="grid gap-10 md:grid-cols-[1fr_1.3fr]">
        <h2 className="font-display text-3xl tracking-tight">
          The process matters as much as the outcome.
        </h2>
        <div className="space-y-4 leading-relaxed text-inksoft">
          <p>
            We believe unfinished ideas, ordinary experiences and difficult lessons deserve a place
            alongside accomplishments. The Founder gives people room to share what they are building
            and what they are becoming.
          </p>
          <p>
            Read across life and stories, learning and growth, ideas and perspectives, and people
            and legacies. Discover perspectives beyond your own, or put yours into words.
          </p>
        </div>
      </div>
      <div className="mt-12 grid gap-4 sm:grid-cols-3">
        {[
          ["01", "Write honestly", "Share the experience, not just the highlight reel."],
          ["02", "Stay curious", "Explore ideas and learn from different perspectives."],
          ["03", "Respect others", "Credit sources and make room for thoughtful disagreement."],
        ].map(([number, title, description]) => (
          <div key={number} className="rounded-2xl border border-line bg-card p-6">
            <p className="text-xs text-ember">{number}</p>
            <h2 className="mt-4 font-display text-xl">{title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-inksoft">{description}</p>
          </div>
        ))}
      </div>
      <section className="mt-12 rounded-2xl bg-inverse p-8 text-inverse-foreground sm:p-12">
        <h2 className="font-display text-3xl">Your story has a place here.</h2>
        <div className="mt-6 flex flex-wrap gap-4">
          <Link
            to="/write"
            className="rounded-full bg-background px-6 py-3 text-sm text-foreground"
          >
            Start writing
          </Link>
          <Link to="/search" className="rounded-full border border-current px-6 py-3 text-sm">
            Explore writing
          </Link>
        </div>
      </section>
    </InformationPage>
  );
}
