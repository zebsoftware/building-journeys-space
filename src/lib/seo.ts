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
};

export function pageTitle(title: string) {
  return `${title} | ${SITE_NAME}`;
}
