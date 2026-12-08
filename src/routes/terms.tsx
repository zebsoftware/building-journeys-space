import { createFileRoute } from "@tanstack/react-router";
import { PolicyLayout, type PolicySection } from "@/components/site/PolicyLayout";

const sections: PolicySection[] = [
  {
    "id": "community",
    "title": "Using the community",
    "paragraphs": [
      "The Founder is a platform for sharing writing, creative work, ideas and personal journeys. Use the service lawfully, respect other members and provide accurate account information. If you are not legally able to enter these terms yourself, use the service only with appropriate permission and supervision."
    ]
  },
  {
    "id": "accounts",
    "title": "Your account",
    "paragraphs": [
      "Keep your credentials secure and do not impersonate another person, share accounts for abusive purposes or attempt to access another member's private information. You are responsible for activity you authorize on your account."
    ]
  },
  {
    "id": "ownership",
    "title": "Your writing and creative work",
    "paragraphs": [
      "You retain ownership of content you have the right to share. By submitting content, you grant The Founder a non-exclusive permission to store, reproduce, format and display it as needed to operate the service, including distributing published material to readers. This permission does not transfer ownership of your work.",
      "You must have the necessary rights and permissions for text, images, quotations and other material you submit. Respect copyright and attribution. Public uploads may be accessible outside the article in which they appear."
    ]
  },
  {
    "id": "conduct",
    "title": "Community standards",
    "paragraphs": [
      "Do not publish unlawful content, threats, harassment, discriminatory abuse, non-consensual personal information, spam, deceptive material, malicious code or content that infringes others' rights. Do not manipulate engagement counts, bypass security controls or disrupt the service.",
      "Distinguish personal opinion, fiction and factual claims where relevant. Give appropriate credit and avoid sharing confidential information."
    ]
  },
  {
    "id": "moderation",
    "title": "Moderation and access",
    "paragraphs": [
      "The Founder may review reports, remove content, restrict access or suspend accounts to protect the community, enforce these terms or meet legal obligations. We cannot guarantee that every post will be reviewed or that inappropriate material will never appear."
    ]
  },
  {
    "id": "content",
    "title": "Community content and availability",
    "paragraphs": [
      "Articles express their authors' views and are not necessarily endorsed by The Founder. Content is for general information and discussion, not a substitute for qualified professional advice. Verify important claims independently.",
      "The service may change or become temporarily unavailable. To the extent permitted by applicable law, it is provided as available, without guarantees of uninterrupted operation or accuracy. Nothing in these terms excludes rights or liabilities that cannot lawfully be excluded."
    ]
  },
  {
    "id": "privacy",
    "title": "Privacy and changes",
    "paragraphs": [
      "Our separate Privacy Policy explains how information is processed. We may update these terms as the service evolves. Material changes should be communicated appropriately before they apply where required by law."
    ]
  },
  {
    "id": "contact",
    "title": "Questions and concerns",
    "paragraphs": [
      "For account, copyright or moderation concerns, contact the operator through your existing communication channel with The Founder. A dedicated support address is not currently configured. Do not post confidential information in public comments."
    ]
  }
];

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service — The Founder" },
      { name: "description", content: "The expectations that help make The Founder a respectful place to write, explore and grow." },
    ],
    links: [{ rel: "canonical", href: "https://thefounderblogs.com/terms" }],
  }),
  component: () => (
    <PolicyLayout title="Terms of Service" intro="The expectations that help make The Founder a respectful place to write, explore and grow." sections={sections} kind="terms" />
  ),
});
