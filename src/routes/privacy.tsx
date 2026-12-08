import { createFileRoute } from "@tanstack/react-router";
import { PolicyLayout, type PolicySection } from "@/components/site/PolicyLayout";

const sections: PolicySection[] = [
  {
    "id": "information",
    "title": "Information we process",
    "paragraphs": [
      "When you register, we process your email address, authentication information and account identifiers through Supabase. Your display name, username, biography and avatar form your public profile. Usernames may contain identifying information, including information derived from older account records.",
      "We store the posts, drafts, comments, bookmarks, likes, reports and uploaded media you submit. We also process technical request information and approximate article view counts to operate and protect the website."
    ]
  },
  {
    "id": "public",
    "title": "What is public",
    "paragraphs": [
      "Published articles, comments, author profiles and associated media can be read by other people and may appear in search results. Draft article text is restricted to authorized accounts and administrators, but uploaded images are stored in public buckets and may remain accessible by direct URL even before publication or after an article is removed.",
      "Do not upload sensitive images or personal information you are not entitled to share. Third parties may copy or cache public material."
    ]
  },
  {
    "id": "purposes",
    "title": "How information is used",
    "paragraphs": [
      "We use information to authenticate users, deliver articles, maintain accounts, enable community interactions, moderate content, prevent misuse and diagnose service problems. We use aggregated engagement and performance measurements to improve the site."
    ]
  },
  {
    "id": "storage",
    "title": "Browser storage and measurement",
    "paragraphs": [
      "Authentication sessions and theme preferences use browser storage. Unsaved writing may be backed up in session storage within your current tab. Closing the tab or clearing browser storage may remove that recovery copy.",
      "When enabled, Vercel Speed Insights measures performance on selected public routes. The integration groups article and profile routes and removes query strings and individual slugs from the reported page URL. Hosting and authentication providers may also process technical information such as IP addresses."
    ]
  },
  {
    "id": "providers",
    "title": "Service providers and external links",
    "paragraphs": [
      "Supabase provides authentication, database and file storage services. Vercel provides hosting, image delivery and performance services. These providers process information to deliver their services, potentially in countries other than your own.",
      "External links and externally hosted images may send requests to other services. Their privacy practices are governed by their own policies."
    ]
  },
  {
    "id": "retention",
    "title": "Retention and security",
    "paragraphs": [
      "We retain information as needed for accounts, publishing, moderation, security and applicable obligations. We use access controls to restrict private records, but no online service can guarantee absolute security. Public media and copies held by others may persist after content is removed."
    ]
  },
  {
    "id": "choices",
    "title": "Your choices and requests",
    "paragraphs": [
      "You can update your display name, biography and avatar from your profile, edit your posts, remove your own comments and manage bookmarks. Signing out removes the active local session. Clearing browser storage can remove local preferences and draft recovery.",
      "For access, correction, account deletion or other privacy requests, contact the operator through the channel by which you joined or communicated with The Founder. A dedicated privacy contact and automated account deletion are not currently available. Do not include passwords or sensitive documents in public comments. Rights and request procedures may depend on applicable law."
    ]
  },
  {
    "id": "changes",
    "title": "Changes to this notice",
    "paragraphs": [
      "We may revise this notice when features or data practices change. The version date above identifies this text."
    ]
  }
];

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — The Founder" },
      { name: "description", content: "How we handle your information, what is visible to others, and the choices available to you." },
    ],
    links: [{ rel: "canonical", href: "https://thefounderblogs.com/privacy" }],
  }),
  component: () => (
    <PolicyLayout title="Privacy Policy" intro="How we handle your information, what is visible to others, and the choices available to you." sections={sections} kind="privacy" />
  ),
});
