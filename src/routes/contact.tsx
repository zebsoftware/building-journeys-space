import { createFileRoute, Link } from "@tanstack/react-router";
import { InformationPage, informationHead, PolicySection } from "@/components/site/InformationPage";

export const Route = createFileRoute("/contact")({
  head: () =>
    informationHead(
      "Contact",
      "Support information for The Founder readers and writers.",
      "/contact",
    ),
  component: ContactPage,
});

function ContactPage() {
  return (
    <InformationPage
      eyebrow="Get in touch"
      title="Contact The Founder"
      description="For account help, feedback, privacy questions and concerns about published material."
    >
      <PolicySection title="Account access">
        <p>
          If you cannot access your account, use the password reset option on the{" "}
          <Link to="/auth" className="underline-link text-foreground">
            sign-in page
          </Link>
          .
        </p>
      </PolicySection>
      <PolicySection title="Feedback, privacy and content concerns">
        <p>
          A dedicated support email and contact form have not yet been published. Please do not post
          passwords, private account information or personal data in public comments.
        </p>
        <p>
          For information about how content and personal information are handled, see our{" "}
          <Link to="/privacy" className="underline-link text-foreground">
            Privacy Policy
          </Link>{" "}
          and{" "}
          <Link to="/terms" className="underline-link text-foreground">
            Terms of Use
          </Link>
          .
        </p>
      </PolicySection>
    </InformationPage>
  );
}
