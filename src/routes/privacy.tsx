import { createFileRoute, Link } from "@tanstack/react-router";
import { InformationPage, informationHead, PolicySection } from "@/components/site/InformationPage";

export const Route = createFileRoute("/privacy")({
  head: () =>
    informationHead(
      "Privacy Policy",
      "How The Founder handles account information, writing, browser storage and performance data.",
      "/privacy",
    ),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <InformationPage
      eyebrow="Privacy"
      title="Privacy Policy"
      description="Understand what information The Founder uses when you read, create an account or share your writing."
    >
      <PolicySection title="1. Information you provide">
        <p>
          When you register, we process your email address, password through our authentication
          provider, and display name. Your profile may include a username, biography, avatar, cover
          image and selected interests. We also store posts, drafts, uploaded images, comments,
          likes, bookmarks and reports associated with your account.
        </p>
      </PolicySection>
      <PolicySection title="2. Why we use information">
        <p>
          We use information to authenticate accounts, deliver and display content, remember
          preferences, support moderation, maintain security and operate the website. Article views
          and engagement counts help display activity.
        </p>
      </PolicySection>
      <PolicySection title="3. Public and private information">
        <p>
          Published articles, comments and public profile fields are visible to readers and may be
          indexed by search engines. Draft text is restricted by account permissions, but uploaded
          images use public storage and may be accessible before publication. Do not upload
          confidential material. Bookmarks and individual account engagement records are restricted
          by account permissions.
        </p>
      </PolicySection>
      <PolicySection title="4. Browser storage and performance">
        <p>
          Browser storage supports sign-in sessions, your light or dark theme, and temporary draft
          recovery in the current tab. Clearing browser data can remove these preferences or local
          drafts. On supported public pages, Vercel Speed Insights measures loading performance; the
          application normalizes article and profile paths and excludes account pages and query
          strings from its telemetry.
        </p>
      </PolicySection>
      <PolicySection title="5. Service providers">
        <p>
          Supabase provides authentication, database and image storage services. Vercel provides
          hosting and performance infrastructure. These providers may process technical information
          needed to deliver and secure their services. External links and externally hosted images
          may be subject to other providers' privacy practices.
        </p>
      </PolicySection>
      <PolicySection title="6. Retention and your choices">
        <p>
          You can edit your profile and writing through available account controls. Information may
          remain in service records or backups after removal; deletion is subject to technical,
          security and legal requirements. Do not assume that removing a post removes every copy of
          an uploaded image or search-engine result.
        </p>
        <p>
          Depending on applicable law, you may have rights to access, correct, delete or restrict
          processing of personal information.
        </p>
      </PolicySection>
      <PolicySection title="Newsletter subscriptions">
        <p>
          If you opt in, we store your email address, consent time and subscription status.
          Resend processes confirmation messages and newsletter delivery. You may unsubscribe
          using the link in a newsletter or contact us to request removal.
        </p>
      </PolicySection>
      <PolicySection title="7. Questions and changes">
        <p>
          See our{" "}
          <Link to="/contact" className="underline-link text-foreground">
            Contact page
          </Link>{" "}
          for the current support information. We may update this notice as features and practices
          change. No online service can guarantee absolute security.
        </p>
      </PolicySection>
    </InformationPage>
  );
}
