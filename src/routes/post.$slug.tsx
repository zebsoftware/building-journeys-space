import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bookmark, Link2, MessageCircle, Share2, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Container, SiteLayout } from "@/components/site/SiteLayout";
import { InitialAvatar } from "@/components/site/InitialAvatar";
import { ArticleSeries } from "@/components/site/ArticleSeries";
import { ReadingProgress } from "@/components/site/ReadingProgress";
import { SafeArticle } from "@/components/site/SafeArticle";
import { PostImage } from "@/components/site/PostImage";
import { ReportButton } from "@/components/site/ReportButton";
import { COMMENT_LIMIT, orderDiscussion, validComment } from "@/lib/discussion";
import { PostRowItem } from "@/components/site/PostCard";
import { useAuth } from "@/hooks/useAuth";
import { REACTIONS, nextReaction, type Reaction } from "@/lib/reactions";
import { CATEGORY_BY_SLUG, categoryLabel } from "@/lib/categories";
import { articleLastModified } from "@/lib/seo-policy";
import { compactNumber, excerptFrom, formatDate, timeAgo } from "@/lib/format";
import { coverFor } from "@/lib/post-images";
import { fetchPostBySlug, fetchPosts } from "@/lib/posts";
import { loadPublicArticle } from "@/lib/public-article.functions";
import { pageTitle, publisher } from "@/lib/seo";
import {
  addComment,
  deleteComment,
  fetchComments,
  fetchEngagement,
  incrementViews,
  toggleBookmark,
  setReaction,
} from "@/lib/engagement";

const sharesSlug = "elon-musk-spacex-shares-children-trump-accounts";

function articleCoverAlt(slug: string, cover: string | null, title: string) {
  if (slug === sharesSlug && cover?.endsWith("/a2825fa2-66b3-4528-a123-5977d6320b67.webp")) {
    return "Parent and child watching a rocket launch, representing the SpaceX share gift";
  }
  if (slug === "why-their-failure-feels-like-our-victory") {
    return "Split portrait showing a warm smiling half and a grey distressed half, illustrating schadenfreude";
  }
  return title;
}

function publicAuthorUsername(username?: string | null) {
  return username && /^[a-zA-Z0-9_.-]{2,60}$/.test(username) ? username : null;
}

function socialImageUrl(cover: string | null, canonical: string): string | null {
  if (!cover) return null;
  try {
    const image = new URL(cover, canonical);
    return image.protocol === "https:" && !image.username && !image.password ? image.href : null;
  } catch {
    return null;
  }
}

export const Route = createFileRoute("/post/$slug")({
  loader: ({ params }) => loadPublicArticle({ data: params.slug }),
  head: ({ params, loaderData }) => {
    const post = loaderData?.post;
    const url = `https://thefounderblogs.com/post/${encodeURIComponent(params.slug)}`;
    const title = post?.title ?? params.slug.replace(/-/g, " ");
    const seoTitle =
      params.slug === sharesSlug
        ? "SpaceX Shares in Trump Accounts: Claim & Sell"
        : params.slug === "why-their-failure-feels-like-our-victory"
          ? `${title}: The Psychology of Schadenfreude`
          : title;
    const description = post
      ? excerptFrom(post.subtitle || post.content, 160)
      : "Read this original story on The Founder Blogs.";
    const image = post ? socialImageUrl(coverFor(post), url) : null;
    const authorUsername = publicAuthorUsername(post?.author?.username);
    const imageAlt = post ? articleCoverAlt(post.slug, coverFor(post), title) : title;

    return {
      meta: [
        { title: pageTitle(seoTitle) },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: url },
        { property: "og:type", content: "article" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
        { name: "twitter:card", content: image ? "summary_large_image" : "summary" },
        ...(image
          ? [
              { property: "og:image", content: image },
              { property: "og:image:alt", content: imageAlt },
              { name: "twitter:image", content: image },
              { name: "twitter:image:alt", content: imageAlt },
            ]
          : []),
        ...(loaderData?.status === "missing" ? [{ name: "robots", content: "noindex" }] : []),
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: post
        ? [
            {
              type: "application/ld+json",
              children: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "BlogPosting",
                headline: title,
                description,
                mainEntityOfPage: url,
                publisher,
                articleSection: categoryLabel(post.category),
                inLanguage: "en",
                datePublished: post.published_at ?? post.created_at,
                ...(articleLastModified(post) ? { dateModified: articleLastModified(post) } : {}),
                ...(image ? { image: [image] } : {}),
                ...(post.author?.display_name
                  ? {
                      author: {
                        "@type": "Person",
                        name: post.author.display_name,
                        ...(authorUsername
                          ? {
                              url: `https://thefounderblogs.com/u/${encodeURIComponent(authorUsername)}`,
                            }
                          : {}),
                      },
                    }
                  : {}),
              }).replace(/</g, "\\u003c"),
            },
          ]
        : [],
    };
  },
  component: PostPage,
});

function PostPage() {
  const {
    post: publicPost,
    related: publicRelated,
    status,
    categoryVisible,
  } = Route.useLoaderData();
  const { slug } = useParams({ from: "/post/$slug" });
  const { user, profile, isAdmin, loading } = useAuth();
  const qc = useQueryClient();
  const [draft, setDraft] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  useEffect(() => {
    setDraft("");
    setReplyTo(null);
  }, [slug, user?.id]);

  const { data: queriedPost, isLoading } = useQuery({
    queryKey: ["post", slug, user?.id ?? null],
    queryFn: () => fetchPostBySlug(slug, { publishedOnly: !user }),
    enabled: !loading,
    initialData: !user ? (publicPost ?? undefined) : undefined,
    staleTime: !user && publicPost ? 120_000 : 30_000,
  });

  const candidate = queriedPost === undefined ? publicPost : queriedPost;
  const post =
    candidate?.status === "published" ||
    (!loading && user && candidate && (candidate.author_id === user.id || isAdmin))
      ? candidate
      : null;
  const published = post?.status === "published";
  useEffect(() => {
    if (!published) return;
    const timer = window.setTimeout(() => {
      if (document.visibilityState !== "visible") return;
      const key = `founder-view:${slug}`;
      try {
        const previous = Number(sessionStorage.getItem(key) ?? 0);
        if (Date.now() - previous < 30 * 60_000) return;
        sessionStorage.setItem(key, String(Date.now()));
      } catch {
        // Browsers may disable storage.
      }
      void incrementViews(slug);
    }, 10_000);
    return () => window.clearTimeout(timer);
  }, [published, slug]);

  const {
    data: comments = [],
    isError: commentsError,
    isLoading: commentsLoading,
  } = useQuery({
    queryKey: ["comments", post?.id, user?.id ?? null],
    staleTime: 120_000,
    queryFn: () => fetchComments(post!.id),
    enabled: !loading && Boolean(post?.id) && published,
  });

  const {
    data: engagement,
    isPending: engagementPending,
    isError: engagementError,
  } = useQuery({
    queryKey: ["engagement", post?.id, user?.id ?? null],
    queryFn: () => fetchEngagement(post!.id, user?.id ?? null),
    enabled: !loading && Boolean(post?.id) && published,
  });

  const { data: related = [] } = useQuery({
    queryKey: ["related", post?.id, post?.category],
    initialData: post?.id === publicPost?.id ? (publicRelated ?? undefined) : undefined,
    staleTime: 300_000,
    queryFn: () => fetchPosts({ category: post!.category, limit: 4 }),
    enabled: Boolean(post?.category) && published,
  });

  const reactionMutation = useMutation({
    mutationFn: (selected: Reaction) =>
      setReaction(
        post!.id,
        user!.id,
        nextReaction(engagement?.reaction ?? null, selected),
        engagement?.reaction ?? null,
      ),
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["engagement", post?.id] }),
        qc.invalidateQueries({ queryKey: ["post", slug] }),
        qc.invalidateQueries({ queryKey: ["author-stats"] }),
        qc.invalidateQueries({ queryKey: ["following-feed"] }),
      ]);
    },
    onError: () => toast.error("Couldn't update your reaction."),
  });

  const bookmarkMutation = useMutation({
    mutationFn: () => toggleBookmark(post!.id, user!.id, Boolean(engagement?.bookmarked)),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["engagement", post?.id] });
      toast.success(engagement?.bookmarked ? "Removed from bookmarks" : "Saved to bookmarks");
    },
    onError: () => toast.error("Couldn't update your bookmark."),
  });

  const commentMutation = useMutation({
    mutationFn: () =>
      addComment({ postId: post!.id, authorId: user!.id, body: draft.trim(), parentId: replyTo }),
    onSuccess: () => {
      setDraft("");
      setReplyTo(null);
      void qc.invalidateQueries({ queryKey: ["comments", post?.id] });
      void qc.invalidateQueries({ queryKey: ["post", slug] });
    },
    onError: () => toast.error("Couldn't post your comment."),
  });

  const removeComment = useMutation({
    mutationFn: (id: string) => deleteComment(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["comments", post?.id] });
      void qc.invalidateQueries({ queryKey: ["post", slug] });
    },
    onError: () => toast.error("Could not delete response."),
  });

  if (!post && (loading || isLoading) && status === "published") {
    return (
      <SiteLayout>
        <Container className="py-24 text-center text-sm text-inksoft">Loading…</Container>
      </SiteLayout>
    );
  }

  if (!post) {
    return (
      <SiteLayout>
        <Container className="py-24 text-center">
          <h1 className="font-display text-3xl">
            {status === "unavailable"
              ? "This article is temporarily unavailable"
              : "This post isn't publicly available"}
          </h1>
          {status === "unavailable" && (
            <p className="mt-4 text-sm text-inksoft">Please try refreshing in a moment.</p>
          )}
          <Link to="/" className="mt-6 inline-block underline-link text-sm text-inksoft">
            Back home
          </Link>
        </Container>
      </SiteLayout>
    );
  }

  const canonical = `https://thefounderblogs.com/post/${encodeURIComponent(post.slug)}`;
  const cover = coverFor(post);
  const canEdit = user?.id === post.author_id || isAdmin;
  const authorUsername = publicAuthorUsername(post.author?.username);
  const shareGiftCover =
    post.slug === sharesSlug && cover?.endsWith("/a2825fa2-66b3-4528-a123-5977d6320b67.webp");

  return (
    <SiteLayout>
      {published && <ReadingProgress slug={slug} />}
      <article>
        <Container className="max-w-[760px] py-14">
          <p className="text-[11px] uppercase tracking-[0.2em] text-ember">
            {published && categoryVisible ? (
              <Link to={CATEGORY_BY_SLUG[post.category].path} className="underline-link">
                {categoryLabel(post.category)}
              </Link>
            ) : (
              categoryLabel(post.category)
            )}
          </p>
          <h1 className="mt-5 font-display text-4xl leading-tight tracking-tight sm:text-5xl">
            {post.title}
          </h1>
          {post.subtitle ? (
            <p className="mt-5 text-xl leading-relaxed text-inksoft">{post.subtitle}</p>
          ) : null}

          <p className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-inksoft">
            <span>{post.author?.display_name ?? "Anonymous"}</span>
            <span aria-hidden="true">·</span>
            <time dateTime={post.published_at ?? post.created_at}>
              {formatDate(post.published_at ?? post.created_at)}
            </time>
            <span aria-hidden="true">·</span>
            <span>{post.read_minutes} min read</span>
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4 border-y border-line py-5">
            <div className="flex w-full flex-wrap items-center justify-end gap-2">
              {canEdit ? (
                <Link
                  to="/edit/$id"
                  params={{ id: post.id }}
                  className="rounded-full border border-line px-4 py-2 text-xs transition-colors hover:bg-muted"
                >
                  Edit
                </Link>
              ) : null}
              {published && (
                <span className="mr-auto text-xs text-inksoft">
                  {compactNumber(post.like_count)} reactions
                </span>
              )}
              <button
                type="button"
                onClick={() => {
                  if (!published) return;
                  if (!user) {
                    toast.error("Sign in to save posts.");
                    return;
                  }
                  bookmarkMutation.mutate();
                }}
                aria-label="Bookmark"
                aria-pressed={Boolean(engagement?.bookmarked)}
                className={`grid size-11 place-items-center rounded-full border border-line transition-colors hover:bg-muted ${
                  engagement?.bookmarked ? "bg-ember/10 text-emberdeep" : ""
                }`}
              >
                <Bookmark className={`size-3.5 ${engagement?.bookmarked ? "fill-current" : ""}`} />
              </button>
              {published && (
                <button
                  type="button"
                  aria-label="Copy link"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(canonical);
                      toast.success("Link copied");
                    } catch {
                      toast.error("Could not copy the link.");
                    }
                  }}
                  className="grid size-11 place-items-center rounded-full border border-line transition-colors hover:bg-muted"
                >
                  <Link2 className="size-3.5" />
                </button>
              )}
              {published && (
                <>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(`${post.title} — ${canonical}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center rounded-full border border-line px-3 text-xs hover:bg-muted"
                  >
                    WhatsApp
                  </a>
                  <button
                    type="button"
                    aria-label="Share article"
                    className="grid size-11 place-items-center rounded-full border border-line hover:bg-muted"
                    onClick={async () => {
                      try {
                        if (navigator.share)
                          await navigator.share({ title: post.title, url: canonical });
                        else {
                          await navigator.clipboard.writeText(canonical);
                          toast.success("Link copied");
                        }
                      } catch (error) {
                        if (!(error instanceof Error && error.name === "AbortError"))
                          toast.error("Could not share article.");
                      }
                    }}
                  >
                    <Share2 className="size-3.5" />
                  </button>
                </>
              )}
            </div>
          </div>

          {cover ? (
            <figure className="mt-10">
              <PostImage
                src={cover}
                alt={articleCoverAlt(post.slug, cover, post.title)}
                variant="article"
                sizes="(min-width: 760px) 712px, calc(100vw - 48px)"
                fetchPriority="high"
                className="aspect-video w-full rounded-xl bg-muted object-cover object-center"
              />
              {shareGiftCover && (
                <figcaption className="mt-2 text-xs leading-relaxed text-inksoft">
                  AI-generated editorial illustration; not a photograph of the actual recipients.
                </figcaption>
              )}
            </figure>
          ) : null}

          {post.day_number ? (
            <p className="mt-10 inline-block rounded-full bg-ember/10 px-4 py-1.5 font-display text-sm text-emberdeep">
              Day {post.day_number}
            </p>
          ) : null}

          <div id="article-body">
            <SafeArticle html={post.content} />
          </div>

          {published && post.series_title && post.series_part && <ArticleSeries post={post} />}

          {post.tags?.length ? (
            <div className="mt-10 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <Link
                  key={tag}
                  to="/search"
                  search={{ tag }}
                  className="inline-flex min-h-11 items-center rounded-full bg-muted px-3 text-xs text-inksoft hover:text-ink"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          ) : null}

          {post.reflection_prompt ? (
            <div className="mt-12 rounded-2xl bg-inverse px-8 py-10 text-inverse-foreground">
              <p className="text-[11px] uppercase tracking-[0.2em] opacity-70">Reflect</p>
              <p className="mt-4 font-display text-2xl leading-snug">{post.reflection_prompt}</p>
              {published && (
                <div className="mt-5">
                  {user ? (
                    <button
                      type="button"
                      className="min-h-11 rounded-full border border-current px-4 text-sm"
                      onClick={() => document.getElementById("response-editor")?.focus()}
                    >
                      Share your response
                    </button>
                  ) : (
                    <Link to="/auth" className="inline-flex min-h-11 items-center underline">
                      Sign in to share your response
                    </Link>
                  )}
                </div>
              )}
            </div>
          ) : null}
          {published && (
            <section
              aria-label="React to this article"
              className="mt-12 rounded-2xl border border-line bg-card p-5 sm:p-7"
            >
              <p className="font-display text-xl">How did this make you feel?</p>
              <p className="mt-2 text-xs text-inksoft">
                Choose one reaction. Select it again to remove it.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {REACTIONS.map((reaction) => (
                  <button
                    key={reaction.id}
                    type="button"
                    aria-pressed={engagement?.reaction === reaction.id}
                    disabled={
                      Boolean(user) &&
                      (engagementPending || engagementError || reactionMutation.isPending)
                    }
                    onClick={() => {
                      if (!user) {
                        toast.error("Sign in to react.");
                        return;
                      }
                      reactionMutation.mutate(reaction.id);
                    }}
                    className={`rounded-full border border-line px-3 py-2 text-xs transition-colors hover:bg-muted disabled:opacity-50 ${engagement?.reaction === reaction.id ? "bg-ember/10 text-emberdeep" : ""}`}
                  >
                    <span aria-hidden="true">{reaction.emoji}</span> {reaction.label}
                  </button>
                ))}
              </div>
              {engagementError && (
                <p role="alert" className="mt-3 text-xs text-inksoft">
                  Reactions could not load. Please refresh.
                </p>
              )}
            </section>
          )}
          {published && (
            <div className="mt-6">
              <ReportButton key={`${post.id}:${user?.id ?? "guest"}`} postId={post.id} />
            </div>
          )}
          <section aria-label="About the author" className="mt-12 border-t border-line pt-8">
            <p className="mb-4 text-xs uppercase tracking-[0.18em] text-ember">Written by</p>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <InitialAvatar
                  name={post.author?.display_name ?? "Anonymous"}
                  url={post.author?.avatar_url}
                  size={40}
                />
                <span>
                  {authorUsername ? (
                    <Link
                      to="/u/$username"
                      params={{ username: authorUsername }}
                      className="block text-sm underline-link"
                    >
                      {post.author?.display_name ?? "Anonymous"}
                    </Link>
                  ) : (
                    <span className="block text-sm">
                      {post.author?.display_name ?? "Anonymous"}
                    </span>
                  )}
                  <span className="block text-xs text-inksoft">
                    {formatDate(post.published_at ?? post.created_at)} · {post.read_minutes} min
                    read
                  </span>
                </span>
              </div>
            </div>
            {post.author?.bio && (
              <p className="mt-4 text-sm leading-relaxed text-inksoft">{post.author.bio}</p>
            )}
          </section>
        </Container>

        {/* Comments */}
        {published && (
          <Container className="max-w-[760px] border-t border-line py-14">
            <h2 className="flex items-center gap-3 font-display text-2xl">
              <MessageCircle className="size-5 text-ember" /> {post.comment_count} responses
            </h2>

            {user && published ? (
              <div className="mt-6">
                {replyTo && (
                  <div className="mb-3 flex items-center gap-3 text-xs text-inksoft">
                    Replying to{" "}
                    {comments.find((comment) => comment.id === replyTo)?.author?.display_name ??
                      "a response"}
                    <button
                      type="button"
                      onClick={() => setReplyTo(null)}
                      className="underline-link"
                    >
                      Cancel reply
                    </button>
                  </div>
                )}
                <textarea
                  id="response-editor"
                  maxLength={COMMENT_LIMIT}
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  rows={4}
                  placeholder={`Share your thoughts, ${profile?.display_name?.split(" ")[0] ?? "friend"}…`}
                  className="w-full rounded-xl border border-line bg-card p-4 text-sm outline-none focus:ring-2 focus:ring-ring"
                />
                <button
                  type="button"
                  disabled={!validComment(draft) || commentMutation.isPending}
                  onClick={() => commentMutation.mutate()}
                  className="mt-3 rounded-full bg-ink px-5 py-2.5 text-sm text-background transition-opacity hover:opacity-90 disabled:opacity-40"
                >
                  {replyTo ? "Post reply" : "Post response"}
                </button>
              </div>
            ) : (
              <p className="mt-6 rounded-xl border border-line bg-card p-5 text-sm text-inksoft">
                <Link to="/auth" className="text-ember underline-link">
                  Sign in
                </Link>{" "}
                to join the conversation.
              </p>
            )}

            <div className="mt-10 space-y-8">
              {commentsLoading && <p className="text-sm text-inksoft">Loading responses…</p>}
              {commentsError && (
                <p role="alert" className="text-sm text-inksoft">
                  Responses could not load.
                </p>
              )}
              {orderDiscussion(comments).map(({ comment, depth }) => (
                <div
                  key={comment.id}
                  className={`flex gap-3 ${depth === 1 ? "ml-4 border-l border-line pl-3 sm:ml-8" : depth === 2 ? "ml-8 border-l border-line pl-3 sm:ml-14" : ""}`}
                >
                  <InitialAvatar
                    name={comment.author?.display_name ?? "Anonymous"}
                    url={comment.author?.avatar_url}
                    size={36}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-3 text-xs text-inksoft">
                      <span className="text-ink">
                        {comment.author?.display_name ?? "Anonymous"}
                      </span>
                      <span>{timeAgo(comment.created_at)}</span>
                      {user && (user.id === comment.author_id || isAdmin) ? (
                        <button
                          type="button"
                          aria-label="Delete comment"
                          disabled={removeComment.isPending}
                          onClick={() => {
                            if (window.confirm("Delete this response and its replies?"))
                              removeComment.mutate(comment.id);
                          }}
                          className="ml-auto text-inksoft hover:text-destructive"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      ) : null}
                    </div>
                    <p className="mt-2 break-words whitespace-pre-wrap text-sm leading-relaxed">
                      {comment.body}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-3">
                      {user && (
                        <button
                          type="button"
                          className="text-xs underline-link"
                          onClick={() => {
                            setReplyTo(comment.id);
                            document.getElementById("response-editor")?.focus();
                          }}
                        >
                          Reply
                        </button>
                      )}
                      <ReportButton
                        key={`${comment.id}:${user?.id ?? "guest"}`}
                        commentId={comment.id}
                      />
                    </div>
                  </div>
                </div>
              ))}
              {!commentsLoading && !commentsError && comments.length === 0 ? (
                <p className="text-sm text-inksoft">No responses yet. Be the first.</p>
              ) : null}
            </div>
          </Container>
        )}

        {/* Related */}
        {published && related.filter((item) => item.id !== post.id).length ? (
          <Container className="max-w-[760px] border-t border-line py-14">
            <h2 className="font-display text-2xl">More in {categoryLabel(post.category)}</h2>
            <div className="mt-4">
              {related
                .filter((item) => item.id !== post.id)
                .slice(0, 3)
                .map((item) => (
                  <PostRowItem key={item.id} post={item} />
                ))}
            </div>
          </Container>
        ) : null}
      </article>
    </SiteLayout>
  );
}
