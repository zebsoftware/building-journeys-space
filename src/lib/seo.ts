import { safeWebUrl } from "./safe-url";
import { socialProfiles } from "./social-profiles";
export const SITE_ORIGIN = "https://thefounderblogs.com";
export const publicPaths = [
  "/",
  "/stories",
  "/learning",
  "/creativity",
  "/ideas",
  "/journeys",
  "/business",
  "/people",
  "/technology",
  "/about",
  "/contribute",
  "/series",
] as const;
export function articleUrl(slug: string) {
  return SITE_ORIGIN + "/post/" + encodeURIComponent(slug);
}
export function xmlEscape(value: string) {
  return value.replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[char] ?? char,
  );
}
export type PublicArticle = {
  slug: string;
  title: string;
  subtitle: string | null;
  cover_image: string | null;
  published_at: string | null;
  updated_at: string;
  content: string;
};
export function articleMetadata(post: PublicArticle) {
  const description = (
    post.subtitle?.trim() ||
    post.content
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim() ||
    "A story from The Founder community."
  ).slice(0, 160);
  const title = post.title + " — The Founder";
  const image = safeWebUrl(post.cover_image);
  return { title, description, image, url: articleUrl(post.slug) };
}
export type SitemapEntry = { path: string; lastmod?: string };

export function sitemapEntriesXml(entries: readonly SitemapEntry[]) {
  const urls = entries.map(({ path, lastmod }) => {
    const timestamp = lastmod ? Date.parse(lastmod) : NaN;
    return (
      "<url><loc>" +
      xmlEscape(SITE_ORIGIN + path) +
      "</loc>" +
      (Number.isFinite(timestamp)
        ? "<lastmod>" + new Date(timestamp).toISOString() + "</lastmod>"
        : "") +
      "</url>"
    );
  });
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls.join("") +
    "</urlset>\n"
  );
}

export function sitemapXml(posts: { slug: string; updated_at: string }[]) {
  const urls = publicPaths.map(
    (path) => "<url><loc>" + xmlEscape(SITE_ORIGIN + path) + "</loc></url>",
  );
  for (const post of posts) {
    const timestamp = Date.parse(post.updated_at);
    urls.push(
      "<url><loc>" +
        xmlEscape(articleUrl(post.slug)) +
        "</loc>" +
        (Number.isFinite(timestamp)
          ? "<lastmod>" + new Date(timestamp).toISOString() + "</lastmod>"
          : "") +
        "</url>",
    );
  }
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls.join("") +
    "</urlset>"
  );
}

export function articleStructuredData(post: PublicArticle) {
  const meta = articleMetadata(post);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: meta.description,
    mainEntityOfPage: meta.url,
    ...(meta.image ? { image: [meta.image] } : {}),
    ...(post.published_at ? { datePublished: post.published_at } : {}),
    dateModified: post.updated_at,
    publisher: { "@type": "Organization", name: "The Founder", url: SITE_ORIGIN },
  };
}

export const SITE_URL = "https://thefounderblogs.com";
export const SITE_NAME = "The Founder Blogs";
export const SITE_TITLE = "The Founder Blogs | Stories, Ideas & Personal Growth";
export const SITE_DESCRIPTION =
  "Explore real-life stories, personal growth, book insights, inspiring people and fresh perspectives. Read, learn and share your own story with The Founder Blogs.";
export const SITE_LOGO = `${SITE_URL}/founder-logo.png`;

export const websiteStructuredData = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  alternateName: "The Founder",
  url: `${SITE_URL}/`,
  description: SITE_DESCRIPTION,
};

export const publisher = {
  "@type": "Organization",
  name: SITE_NAME,
  url: SITE_URL,
  logo: { "@type": "ImageObject", url: SITE_LOGO },
  sameAs: Object.values(socialProfiles),
};

export function pageTitle(title: string) {
  return `${title} | ${SITE_NAME}`;
}
