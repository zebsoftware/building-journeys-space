import { createFileRoute, Link } from "@tanstack/react-router";
import { InformationPage, informationHead, PolicySection } from "@/components/site/InformationPage";

export const Route = createFileRoute("/terms")({
  head: () =>
    informationHead(
      "Terms of Use",
      "The rules for reading, writing and participating on The Founder.",
      "/terms",
    ),
  component: TermsPage,
});

function TermsPage() {
  return (
    <InformationPage
      eyebrow="Community and use"
      title="Terms of Use"
      description="These terms describe the responsibilities that come with reading, publishing and participating on The Founder."
    >
      <PolicySection title="1. Accounts and access">
        <p>
          Keep your credentials secure, provide accurate account information and use the service
          only when you are legally permitted to do so. You are responsible for activity through
          your account. If you are below the age at which you can agree to these terms
          independently, obtain any legally required parent or guardian permission.
        </p>
      </PolicySection>
      <PolicySection title="2. Your writing and rights">
        <p>
          You retain ownership of original material you submit. By submitting material, you grant
          The Founder a non-exclusive, royalty-free permission to store, reproduce, format and
          display it as needed to operate the service and make published material available to
          readers. You must own or have permission to use submitted material, including images,
          quotations and third-party work.
        </p>
      </PolicySection>
      <PolicySection title="3. Community conduct">
        <p>
          Do not publish unlawful material, harassment, threats, hate, spam, impersonation,
          malicious code or private information about others without permission. Respect
          intellectual property, distinguish fiction from factual claims where appropriate, and
          disagree without targeting people.
        </p>
      </PolicySection>
      <PolicySection title="4. Moderation and availability">
        <p>
          We may restrict access or remove content that violates these terms, applicable law or the
          safety of the community. Features may change or become unavailable. Keep independent
          copies of important writing and do not rely on the service as your only backup.
        </p>
      </PolicySection>
      <PolicySection title="5. Reader responsibility">
        <p>
          Articles reflect their authors' perspectives and are not necessarily verified or endorsed
          by The Founder. Content is for general information and discussion, not professional
          advice. Use independent judgment before relying on it or visiting third-party links.
        </p>
      </PolicySection>
      <PolicySection title="6. Privacy and changes">
        <p>
          Read the{" "}
          <Link to="/privacy" className="underline-link text-foreground">
            Privacy Policy
          </Link>{" "}
          for information about data handling. These terms may be updated as the service evolves.
          Nothing in these terms excludes rights or protections that cannot lawfully be excluded.
        </p>
        <p>
          See the{" "}
          <Link to="/contact" className="underline-link text-foreground">
            Contact page
          </Link>{" "}
          for current support information.
        </p>
      </PolicySection>
    </InformationPage>
  );
}
