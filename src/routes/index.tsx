import { Await, createFileRoute, Link } from "@tanstack/react-router";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";

import heroRoadSmall from "@/assets/hero-road-480.webp";
import heroRoadMedium from "@/assets/hero-road-720.webp";
import heroRoad from "@/assets/hero-road-960.webp";
import heroFont from "@/assets/fonts/fraunces-latin.woff2?url";
import { Container, SectionHeading, SiteLayout } from "@/components/site/SiteLayout";
import { CreativityCard, JourneyCard, PostCard, PostRowItem } from "@/components/site/PostCard";
import { CATEGORIES } from "@/lib/categories";
import { loadPublicHome } from "@/lib/public-home.functions";

export const Route = createFileRoute("/")({
  head: () => ({
    links: [
      { rel: "canonical", href: "https://thefounderblogs.com/" },
      { rel: "preload", href: heroFont, as: "font", type: "font/woff2", crossOrigin: "anonymous" },
    ],
    meta: [
      { title: "The Founder — Everyone is creating something" },
      {
        name: "description",
        content:
          "Read and write honest stories, journeys, ideas, creative work and lessons from people creating something.",
      },
      { property: "og:title", content: "The Founder — Everyone is creating something" },
      {
        property: "og:description",
        content: "A warm, editorial community for the process, not just the finish line.",
      },
    ],
  }),
  loader: () => ({ feed: loadPublicHome() }),
  component: Index,
});

function Index() {
  const { feed } = Route.useLoaderData();

  return (
    <SiteLayout>
      {/* Hero */}
      <section className="border-b border-line">
        <Container className="grid gap-12 py-16 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:py-24">
          <div>
            <h1 className="font-display text-5xl leading-[1.05] tracking-tight sm:text-6xl">
              Everyone is creating something.
            </h1>
            <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-inksoft">
              The Founder is a home for the honest middle of the work — the stories, journeys, ideas
              and creative attempts that rarely make it to a highlight reel.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                to="/write"
                className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm text-background transition-opacity hover:opacity-90"
              >
                Start writing <ArrowRight className="size-4" />
              </Link>
              <Link
                to="/stories"
                className="rounded-full border border-line px-6 py-3 text-sm transition-colors hover:bg-muted"
              >
                Read stories
              </Link>
            </div>
          </div>
          <div className="overflow-hidden rounded-2xl bg-muted">
            <img
              src={heroRoad}
              srcSet={`${heroRoadSmall} 480w, ${heroRoadMedium} 720w, ${heroRoad} 960w`}
              sizes="(min-width: 1200px) 520px, (min-width: 1024px) 46vw, calc(100vw - 48px)"
              width={960}
              height={1200}
              fetchPriority="high"
              alt="A quiet road at golden hour"
              className="aspect-[5/4] w-full object-cover"
            />
          </div>
        </Container>
      </section>

      {/* Categories */}
      <section aria-labelledby="category-heading" className="border-b border-line">
        <Container className="py-14">
          <h2 id="category-heading" className="sr-only">
            Browse by category
          </h2>
          <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((category) => (
              <Link
                key={category.slug}
                to={category.path}
                className="group bg-background p-6 transition-colors hover:bg-card"
              >
                <p className="font-display text-xs text-ember">{category.index}</p>
                <h3 className="mt-4 font-display text-lg font-medium">{category.label}</h3>
                <p className="mt-2 text-sm leading-relaxed text-inksoft">{category.tagline}</p>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <Suspense
        fallback={
          <Container className="py-16">
            <p className="text-sm text-inksoft" role="status">
              Loading community posts…
            </p>
          </Container>
        }
      >
        <Await promise={feed}>{(posts) => <HomeFeed posts={posts} />}</Await>
      </Suspense>

      {/* About The Founder */}
      <section id="about" className="border-b border-line bg-card">
        <Container className="grid gap-10 py-20 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-ember">Our purpose</p>
            <h2 className="mt-4 font-display text-4xl leading-tight tracking-tight sm:text-5xl">
              Not just for founders. For everyone becoming.
            </h2>
          </div>
          <div className="max-w-[58ch] space-y-5 text-base leading-relaxed text-inksoft">
            <p>
              Every meaningful thing begins somewhere: a first sentence, an unfinished idea, a
              lesson learned the difficult way. The Founder is a home for everything between
              starting and figuring it out.
            </p>
            <p>
              You don't need a company, a following, or a perfect success story to belong. If you're
              writing, learning, making, trying again, or finding your way, your story deserves room
              to grow.
            </p>
            <Link
              to="/write"
              className="inline-flex items-center gap-2 pt-2 text-sm font-medium text-foreground underline-link"
            >
              Share your story <ArrowRight className="size-4" />
            </Link>
          </div>
        </Container>
      </section>

      {/* Reflect */}
      <section>
        <Container className="py-20">
          <div className="rounded-2xl bg-inverse px-8 py-16 text-center text-inverse-foreground">
            <p className="text-[11px] uppercase tracking-[0.22em] opacity-70">
              A prompt to sit with
            </p>
            <p className="mx-auto mt-6 max-w-[24ch] font-display text-3xl leading-snug sm:text-4xl">
              What are you creating that nobody sees yet?
            </p>
            <Link
              to="/write"
              className="mt-9 inline-flex items-center gap-2 rounded-full bg-background px-6 py-3 text-sm text-foreground transition-opacity hover:opacity-90"
            >
              Write your answer <ArrowRight className="size-4" />
            </Link>
          </div>
        </Container>
      </section>
    </SiteLayout>
  );
}

function HomeFeed({ posts }: { posts: Awaited<ReturnType<typeof loadPublicHome>> }) {
  const { latest, journeys, ideas, creativity, learning, business, people } = posts;
  return (
    <>
      {/* Featured */}
      <section className="border-b border-line">
        <Container className="py-16">
          <SectionHeading
            eyebrow="Featured"
            title="Fresh from the community"
            action={
              <Link to="/search" className="underline-link text-sm text-inksoft">
                Browse all
              </Link>
            }
          />
          {latest?.length ? (
            <div className="grid items-stretch gap-8 md:grid-cols-2">
              {latest.map((post) => (
                <PostCard key={post.id} post={post} featured />
              ))}
            </div>
          ) : (
            <p className="text-sm text-inksoft">
              {latest === null ? "Posts are temporarily unavailable." : "No posts published yet."}
            </p>
          )}
        </Container>
      </section>

      {/* Journeys */}
      {journeys?.length ? (
        <section className="border-b border-line bg-card">
          <Container className="py-16">
            <SectionHeading
              eyebrow="In progress"
              title="Journeys worth following"
              action={
                <Link to="/journeys" className="underline-link text-sm text-inksoft">
                  All journeys
                </Link>
              }
            />
            <div className="grid gap-6 md:grid-cols-3">
              {journeys.map((post) => (
                <JourneyCard key={post.id} post={post} />
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      {/* Ideas */}
      {ideas?.length ? (
        <section className="border-b border-line">
          <Container className="py-16">
            <SectionHeading
              eyebrow="Thinking out loud"
              title="Ideas in the open"
              action={
                <Link to="/ideas" className="underline-link text-sm text-inksoft">
                  All ideas
                </Link>
              }
            />
            <div className="grid gap-x-10 md:grid-cols-2">
              {ideas.map((post) => (
                <PostRowItem key={post.id} post={post} />
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      {(
        [
          { path: "/learning", title: "Learning & Growth", entries: learning },
          { path: "/business", title: "Business & Startups", entries: business },
          { path: "/people", title: "People & Legacies", entries: people },
        ] as const
      ).map(({ path, title, entries }) => (
        <section key={path} className="border-b border-line">
          <Container className="py-16">
            <SectionHeading
              eyebrow="Discover"
              title={title}
              action={
                <Link to={path} className="underline-link text-sm text-inksoft">
                  Browse all
                </Link>
              }
            />
            {entries?.length ? (
              <div className="grid gap-x-10 md:grid-cols-2">
                {entries.map((post) => (
                  <PostRowItem key={post.id} post={post} />
                ))}
              </div>
            ) : (
              <p className="text-sm text-inksoft">
                {entries === null
                  ? "Posts are temporarily unavailable."
                  : "No posts here yet. Share your perspective."}
              </p>
            )}
          </Container>
        </section>
      ))}
      {/* Creativity */}
      {creativity?.length ? (
        <section className="border-b border-line">
          <Container className="py-16">
            <SectionHeading
              eyebrow="Made by hand"
              title="Creativity"
              action={
                <Link to="/creativity" className="underline-link text-sm text-inksoft">
                  All work
                </Link>
              }
            />
            <div className="columns-1 gap-6 sm:columns-2 lg:columns-3">
              {creativity.map((post) => (
                <CreativityCard key={post.id} post={post} />
              ))}
            </div>
          </Container>
        </section>
      ) : null}
    </>
  );
}
