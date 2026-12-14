import { createFileRoute, Link } from "@tanstack/react-router";
import { InformationPage, informationHead, PolicySection } from "@/components/site/InformationPage";

export const Route = createFileRoute("/contribute")({
  head: () =>
    informationHead(
      "Contributor guidelines",
      "Share original stories, thoughtful ideas and real experiences with The Founder Blogs.",
      "/contribute",
    ),
  component: ContributePage,
});

function ContributePage() {
  return (
    <InformationPage
      eyebrow="Write with us"
      title="Your perspective belongs here."
      description="You do not need to be a professional writer. Bring an original experience, a thoughtful idea or something worth learning."
    >
      <PolicySection title="What to write">
        <p>
          Explore life and stories, learning and growth, ideas and perspectives, or people and
          legacies. Give readers a specific experience, question or insight rather than generic
          advice. Write in accessible English and explain local references when needed.
        </p>
      </PolicySection>
      <PolicySection title="Make it original and accurate">
        <p>
          Write in your own voice. Check facts, credit sources, label fiction and reconstructed
          dialogue, and disclose substantial AI assistance. Never invent interviews or present
          generated illustrations as photographs of real events.
        </p>
      </PolicySection>
      <PolicySection title="Respect people and their privacy">
        <p>
          Obtain permission before identifying private individuals or sharing their photos or
          messages. Use pseudonyms when appropriate. Publish only material you own or have
          permission to use. Disclose sponsorships and affiliate relationships clearly.
        </p>
      </PolicySection>
      <PolicySection title="Prepare your story">
        <p>
          Choose a clear title, an engaging opening and a meaningful ending. A typical story may
          be 600 to 1,200 words, but substance matters more than length. Add a relevant cover,
          category and focused tags. Check the preview before publishing.
        </p>
      </PolicySection>
      <PolicySection title="Publishing and ownership">
        <p>
          Sign in, create a draft, review it and publish when ready. Community posts are subject to
          moderation under our terms. You retain ownership of your original work; see our terms
          for details. Publication does not guarantee payment or promotion.
        </p>
      </PolicySection>
      <div className="mt-8 flex flex-wrap gap-4">
        <Link to="/write" className="rounded-full bg-ink px-6 py-3 text-sm text-background">
          Start writing
        </Link>
        <Link to="/terms" className="rounded-full border border-line px-6 py-3 text-sm">
          Read our terms
        </Link>
        <Link to="/contact" className="rounded-full border border-line px-6 py-3 text-sm">
          Ask a question
        </Link>
      </div>
    </InformationPage>
  );
}
