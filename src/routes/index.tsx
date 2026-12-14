import { Await, createFileRoute, Link } from "@tanstack/react-router";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import heroFont from "@/assets/fonts/fraunces-latin.woff2?url";
import { Container, SectionHeading, SiteLayout } from "@/components/site/SiteLayout";
import { Newsletter } from "@/components/site/Newsletter";
import { PostCard, PostRowItem } from "@/components/site/PostCard";
import { editorialCategories, useEditorialSettings, DEFAULT_EDITORIAL } from "@/lib/editorial";
import { loadPublicHome } from "@/lib/public-home.functions";
import {
  SITE_TITLE,
  SITE_DESCRIPTION,
  SITE_URL,
  SITE_LOGO,
  publisher,
  websiteStructuredData,
} from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () => ({
    links: [
      { rel: "canonical", href: "https://thefounderblogs.com/" },
      { rel: "preload", href: heroFont, as: "font", type: "font/woff2", crossOrigin: "anonymous" },
    ],
    meta: [
      { title: SITE_TITLE },
      {
        name: "description",
        content: SITE_DESCRIPTION,
      },
      { property: "og:title", content: SITE_TITLE },
      {
        property: "og:description",
        content: SITE_DESCRIPTION,
      },
      { property: "og:url", content: `${SITE_URL}/` },
      { property: "og:image", content: SITE_LOGO },
      { name: "twitter:title", content: SITE_TITLE },
      { name: "twitter:description", content: SITE_DESCRIPTION },
      { name: "twitter:image", content: SITE_LOGO },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(websiteStructuredData),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({ "@context": "https://schema.org", ...publisher }),
      },
    ],
  }),
  loader: () => ({ feed: loadPublicHome() }),
  component: Index,
});

function Index() {
  const { feed } = Route.useLoaderData();
  const { data: editorial = DEFAULT_EDITORIAL } = useEditorialSettings();
  const categories = editorialCategories(editorial.active_categories);
  return (
    <SiteLayout>
      <section className="border-b border-line">
        <Container className="py-16 text-center sm:py-24">
          <p className="text-xs uppercase tracking-[0.25em] text-ember">For curious minds</p>
          <h1 className="mx-auto mt-5 max-w-4xl font-display text-5xl leading-[1.08] tracking-tight sm:text-7xl">
            Everyone has a <span className="italic text-ember">story worth sharing.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-inksoft">
            Explore real-life stories, personal growth, book insights, inspiring people and fresh
            perspectives. Read, learn and share your own story with The Founder Blogs.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/search"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm text-background"
            >
              Start exploring <ArrowRight className="size-4" />
            </Link>
            <Link
              to="/write"
              className="rounded-full border border-line px-6 py-3 text-sm hover:bg-muted"
            >
              Share your story
            </Link>
          </div>
          <Link to="/series" className="mt-5 inline-block text-sm underline-link text-inksoft">
            Explore article series
          </Link>
          <p className="mt-8 text-xs uppercase tracking-[0.2em] text-inksoft">
            Read. Discover. Question. Grow.
          </p>
        </Container>
      </section>
      <Suspense
        fallback={
          <Container className="py-10">
            <p role="status" className="text-sm text-inksoft">
              Loading articles…
            </p>
          </Container>
        }
      >
        <Await promise={feed}>{(posts) => <HomeFeed posts={posts} />}</Await>
      </Suspense>
      <section className="border-b border-line bg-card">
        <Container className="py-14">
          <SectionHeading eyebrow="Follow your curiosity" title="Explore by topic" />
          <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category) => (
              <Link
                key={category.slug}
                to={category.path}
                className="group bg-background p-6 transition-colors hover:bg-card"
              >
                <p className="font-display text-xs text-ember">{category.index}</p>
                <h3 className="mt-3 font-display text-xl">{category.label}</h3>
                <p className="mt-2 text-sm leading-relaxed text-inksoft">{category.blurb}</p>
              </Link>
            ))}
          </div>
        </Container>
      </section>
      {editorial.show_newsletter && (
        <Container className="py-12">
          <Newsletter />
        </Container>
      )}
      {editorial.show_community && (
        <section className="bg-card">
          <Container className="py-16">
            <div className="rounded-2xl bg-inverse p-8 text-inverse-foreground sm:p-12">
              <p className="text-xs uppercase tracking-widest">A community for curious minds</p>
              <h2 className="mt-3 font-display text-4xl">Your perspective belongs here.</h2>
              <p className="mt-4 max-w-xl leading-relaxed">
                You don't need to be a company founder, an expert or a famous writer. Share what
                you've experienced, what you've learned, or what makes you curious.
              </p>
              <Link
                to="/write"
                className="mt-6 inline-block rounded-full bg-background px-6 py-3 text-sm text-foreground"
              >
                Share your story
              </Link>
            </div>
          </Container>
        </section>
      )}
    </SiteLayout>
  );
}

function HomeFeed({ posts }: { posts: Awaited<ReturnType<typeof loadPublicHome>> }) {
  const latest = posts.latest ?? [];
  return (
    <>
      {posts.featured && (
        <section className="border-b border-line bg-card">
          <Container className="py-12">
            <SectionHeading eyebrow="Selected by our editors" title="Editor’s pick" />
            <div className="max-w-xl">
              <PostCard post={posts.featured} />
            </div>
          </Container>
        </section>
      )}
      {latest.length > 0 ? (
        <section className="border-b border-line">
          <Container className="py-12">
            <SectionHeading
              eyebrow="Fresh perspectives"
              title="Latest articles"
              action={
                <Link to="/search" className="underline-link text-sm text-inksoft">
                  Explore all
                </Link>
              }
            />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {latest.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </Container>
        </section>
      ) : (
        <Container className="py-10">
          <p className="text-center text-sm text-inksoft">
            {posts.latest === null
              ? "Articles are temporarily unavailable."
              : "New stories are coming. Be part of the beginning."}
          </p>
        </Container>
      )}
      {editorialCategories(posts.settings.active_categories).map((category) => {
        const entries = posts.byCategory[category.slug];
        if (!entries?.length) return null;
        return (
          <section key={category.slug} className="border-b border-line">
            <Container className="py-12">
              <SectionHeading
                eyebrow={category.tagline}
                title={category.label}
                action={
                  <Link to={category.path} className="underline-link text-sm text-inksoft">
                    Browse all
                  </Link>
                }
              />
              <div className="grid gap-x-10 md:grid-cols-2">
                {entries.map((post) => (
                  <PostRowItem key={post.id} post={post} />
                ))}
              </div>
            </Container>
          </section>
        );
      })}
    </>
  );
}
