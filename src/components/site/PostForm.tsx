import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { PolicyLinks } from "@/components/site/InformationPage";
import { Container, SiteLayout } from "@/components/site/SiteLayout";
import { CATEGORIES, CATEGORY_BY_SLUG, type CategorySlug } from "@/lib/categories";
import { SafeArticle } from "@/components/site/SafeArticle";
import { draftKey, draftSchema, validateDraft, writingPrompts } from "@/lib/publishing";
import { safeWebUrl } from "@/lib/safe-url";
import { readingMinutes, slugify } from "@/lib/format";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { uploadImage, validateImage } from "@/lib/cover-upload";
import type { PostRow } from "@/lib/posts";

const Editor = lazy(() =>
  import("@/components/site/Editor").then((module) => ({ default: module.Editor })),
);

export type PostDraft = {
  title: string;
  subtitle: string;
  category: CategorySlug;
  tags: string;
  coverImage: string;
  reflectionPrompt: string;
  dayNumber: string;
  seriesTitle: string;
  seriesPart: string;
  content: string;
};

function toDraft(post?: PostRow | null): PostDraft {
  return {
    title: post?.title ?? "",
    subtitle: post?.subtitle ?? "",
    category: (post?.category as CategorySlug) ?? "stories",
    tags: post?.tags?.join(", ") ?? "",
    coverImage: post?.cover_image ?? "",
    reflectionPrompt: post?.reflection_prompt ?? "",
    dayNumber: post?.day_number ? String(post.day_number) : "",
    seriesTitle: post?.series_title ?? "",
    seriesPart: post?.series_part ? String(post.series_part) : "",
    content: post?.content ?? "",
  };
}

export function PostForm({ existing }: { existing?: PostRow | null }) {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [draft, setDraft] = useState<PostDraft>(() => toDraft(existing));
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const [preview, setPreview] = useState(false);
  const [recovery, setRecovery] = useState<PostDraft | null>(null);
  const [dirty, setDirty] = useState(false);
  const [editorVersion, setEditorVersion] = useState(0);
  const storageKey = user ? draftKey(user.id, existing?.id) : null;
  useEffect(() => {
    if (!storageKey) return;
    try {
      const raw = sessionStorage.getItem(storageKey);
      if (raw) {
        const parsed = draftSchema.safeParse(JSON.parse(raw));
        if (parsed.success) setRecovery(parsed.data);
      }
    } catch {
      /* local storage unavailable */
    }
  }, [storageKey]);
  useEffect(() => {
    if (!storageKey || !dirty || recovery) return;
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(draft));
    } catch {
      /* local storage unavailable */
    }
  }, [storageKey, dirty, recovery, draft]);
  const clearRecovery = () => {
    if (storageKey) {
      try {
        sessionStorage.removeItem(storageKey);
      } catch {
        /* local storage unavailable */
      }
    }
    setRecovery(null);
    setDirty(false);
  };

  const [uploading, setUploading] = useState(false);
  const [editorUploading, setEditorUploading] = useState(false);
  const editorUploadingRef = useRef(false);

  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const set = <K extends keyof PostDraft>(key: K, value: PostDraft[K]) => {
    setDirty(true);
    setDraft((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const handleEditorUploading = (isUploading: boolean) => {
    editorUploadingRef.current = isUploading;
    setEditorUploading(isUploading);
  };

  const chooseImage = (file?: File) => {
    if (!file) return;

    try {
      validateImage(file, "cover");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Choose a supported image.");
      return;
    }

    setSelectedImage(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const save = async (status: "draft" | "published") => {
    if (busyRef.current || recovery) return;

    if (editorUploadingRef.current) {
      toast.error("Please finish uploading the blog image first.");
      return;
    }

    if (!user) {
      toast.error("Please sign in first.");
      return;
    }

    const validation = validateDraft(
      draft,
      status === "published" && !(selectedImage && draft.category === "creativity"),
    );
    if (validation) {
      toast.error(validation);
      return;
    }

    busyRef.current = true;
    setBusy(true);

    try {
      let coverImage = draft.coverImage.trim();

      // Upload cover image from the user's gallery.
      if (selectedImage) {
        if (!window.confirm("Uploaded images are public, even in drafts. Continue?")) return;
        setUploading(true);

        coverImage = await uploadImage(selectedImage, user.id, "cover");

        setUploading(false);
      }

      const payload = {
        title: draft.title.trim(),
        subtitle: draft.subtitle.trim() || null,
        category: draft.category,
        tags: draft.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
        cover_image: safeWebUrl(coverImage) ?? null,
        reflection_prompt: draft.reflectionPrompt.trim() || null,
        day_number: draft.dayNumber ? Number(draft.dayNumber) : null,
        series_title: draft.seriesTitle.trim() || null,
        series_part: draft.seriesPart ? Number(draft.seriesPart) : null,
        content: draft.content,
        read_minutes: readingMinutes(draft.content),
        status,
        published_at:
          status === "published" ? (existing?.published_at ?? new Date().toISOString()) : null,
      };

      if (existing) {
        const { error } = await supabase
          .from("posts")
          .update(payload)
          .eq("id", existing.id)
          .select("id")
          .single();

        if (error) throw error;
        clearRecovery();

        toast.success(
          status === "published" ? "Post updated successfully" : "Draft saved successfully",
        );

        void navigate({
          to: "/post/$slug",
          params: { slug: existing.slug },
        });
      } else {
        const slug = `${slugify(draft.title)}-${Math.random().toString(36).slice(2, 7)}`;

        const { error } = await supabase.from("posts").insert({
          ...payload,
          slug,
          author_id: user.id,
        });

        if (error) throw error;

        toast.success(
          status === "published" ? "Post published successfully" : "Draft saved successfully",
        );

        void navigate(
          status === "published"
            ? {
                to: "/post/$slug",
                params: { slug },
              }
            : {
                to: "/",
              },
        );
      }

      void queryClient.invalidateQueries();
      if (existing) void queryClient.invalidateQueries({ queryKey: ["post", existing.slug] });
      setDraft((current) => ({ ...current, coverImage }));
      setSelectedImage(null);
      setPreviewUrl(null);
    } catch (error) {
      console.error("Post save error:", error);

      toast.error(error instanceof Error ? error.message : "Couldn't save your post.");
    } finally {
      setUploading(false);
      setBusy(false);
      busyRef.current = false;
    }
  };

  const field =
    "mt-2 w-full rounded-xl border border-line bg-card px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring";

  const labelClass = "text-xs uppercase tracking-[0.15em] text-inksoft";

  if (loading) {
    return (
      <SiteLayout>
        <Container className="py-24 text-center text-sm text-inksoft">Loading…</Container>
      </SiteLayout>
    );
  }

  if (!user) {
    return (
      <SiteLayout>
        <Container className="max-w-[520px] py-24 text-center">
          <h1 className="font-display text-3xl">Sign in to write</h1>

          <p className="mt-3 text-sm text-inksoft">
            You need an account to publish on The Founder.
          </p>

          <button
            type="button"
            onClick={() => void navigate({ to: "/auth" })}
            className="mt-7 rounded-full bg-ink px-6 py-3 text-sm text-background"
          >
            Sign in
          </button>
          <PolicyLinks writing />
        </Container>
      </SiteLayout>
    );
  }

  const savingDisabled = busy || uploading || editorUploading || Boolean(recovery);

  return (
    <SiteLayout>
      <Container className="max-w-[880px] py-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-3xl tracking-tight">
            {existing ? "Edit post" : "Write a post"}
          </h1>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={savingDisabled}
              onClick={() => setPreview((v) => !v)}
              className="rounded-full border border-line px-5 py-2.5 text-sm"
            >
              {preview ? "Return to editor" : "Preview"}
            </button>
            <button
              type="button"
              disabled={savingDisabled}
              onClick={() => void save("draft")}
              className="rounded-full border border-line px-5 py-2.5 text-sm transition-colors hover:bg-muted disabled:opacity-50"
            >
              {busy ? "Saving…" : "Save draft"}
            </button>

            <button
              type="button"
              disabled={savingDisabled}
              onClick={() => void save("published")}
              className="rounded-full bg-ink px-5 py-2.5 text-sm text-background transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {uploading || editorUploading
                ? "Uploading image…"
                : busy
                  ? "Saving…"
                  : existing?.status === "published"
                    ? "Update"
                    : "Publish"}
            </button>
          </div>
        </div>

        <PolicyLinks writing />

        {recovery && (
          <div className="mt-5 rounded-xl border border-line p-4 text-sm">
            Unsaved writing found in this tab.
            <div className="mt-3 flex gap-3">
              <button
                type="button"
                className="underline-link"
                onClick={() => {
                  setDraft(recovery);
                  setRecovery(null);
                  setDirty(true);
                  setEditorVersion((v) => v + 1);
                }}
              >
                Restore draft
              </button>
              <button type="button" className="underline-link" onClick={clearRecovery}>
                Discard backup
              </button>
            </div>
          </div>
        )}
        {dirty && !recovery && (
          <p className="mt-3 text-xs text-inksoft">
            Local draft recovery is limited to this tab; selected files are not backed up.
          </p>
        )}
        <fieldset disabled={savingDisabled} className={preview ? "hidden" : ""}>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className={labelClass}>Title</span>

              <input
                value={draft.title}
                onChange={(e) => set("title", e.target.value)}
                className={field}
              />
            </label>

            <label className="block sm:col-span-2">
              <span className={labelClass}>Subtitle</span>

              <input
                value={draft.subtitle}
                onChange={(e) => set("subtitle", e.target.value)}
                className={field}
              />
            </label>

            <label className="block">
              <span className={labelClass}>Category</span>

              <select
                value={draft.category}
                onChange={(e) => set("category", e.target.value as CategorySlug)}
                className={field}
              >
                {CATEGORIES.map((category) => (
                  <option key={category.slug} value={category.slug}>
                    {category.label}
                  </option>
                ))}
              </select>
              <span className="mt-2 block text-xs text-inksoft">
                Suggested topics: {CATEGORY_BY_SLUG[draft.category].topics.join(" · ")}
              </span>
            </label>

            <label className="block">
              <span className={labelClass}>Tags (comma separated)</span>

              <input
                value={draft.tags}
                onChange={(e) => set("tags", e.target.value)}
                className={field}
              />
            </label>

            {/* COVER IMAGE UPLOAD */}
            <div className="block">
              <label htmlFor="cover-image-upload" className={labelClass}>
                Cover image from gallery
              </label>

              <input
                id="cover-image-upload"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                disabled={savingDisabled}
                onChange={(e) => chooseImage(e.target.files?.[0])}
                className={field}
              />

              <p className="mt-2 text-xs text-inksoft">
                Choose an image up to 5 MB. Compatible images are optimized before upload.
              </p>

              {(previewUrl || draft.coverImage) && (
                <div className="mt-4">
                  <p className="mb-2 text-xs text-inksoft">Image preview</p>

                  <img
                    src={previewUrl || draft.coverImage}
                    alt="Selected blog cover"
                    className="h-48 w-full rounded-xl border border-line object-cover"
                  />
                </div>
              )}

              {uploading && <p className="mt-2 text-sm text-inksoft">Uploading cover image…</p>}
            </div>

            <label className="block">
              <span className={labelClass}>Day number (journeys)</span>

              <input
                type="number"
                value={draft.dayNumber}
                onChange={(e) => set("dayNumber", e.target.value)}
                className={field}
              />
            </label>

            <label className="block">
              <span className={labelClass}>Series title (optional)</span>
              <input
                maxLength={100}
                value={draft.seriesTitle}
                onChange={(e) => set("seriesTitle", e.target.value)}
                className={field}
              />
              <span className="mt-2 block text-xs text-inksoft">
                Use the same series title on each article in the series.
              </span>
            </label>
            <label className="block">
              <span className={labelClass}>Series part (optional)</span>
              <input
                type="number"
                min={1}
                max={1000}
                value={draft.seriesPart}
                onChange={(e) => set("seriesPart", e.target.value)}
                className={field}
              />
            </label>
            <label className="block sm:col-span-2">
              <span className={labelClass}>Reflection prompt</span>

              <input
                value={draft.reflectionPrompt}
                onChange={(e) => set("reflectionPrompt", e.target.value)}
                className={field}
              />
            </label>
          </div>

          <details className="mt-6 rounded-xl border border-line p-4 text-sm">
            <summary>Optional writing guide</summary>
            <ol className="mt-3 list-decimal pl-5">
              {writingPrompts[draft.category].map((prompt) => (
                <li key={prompt}>{prompt}</li>
              ))}
            </ol>
          </details>
          {/* BLOG CONTENT EDITOR WITH GALLERY UPLOAD */}
          <div className="mt-8">
            <Suspense
              fallback={
                <p role="status" className="min-h-48 text-sm text-inksoft">
                  Loading editor…
                </p>
              }
            >
              <Editor
                key={editorVersion}
                disabled={savingDisabled}
                value={draft.content}
                onChange={(html) => set("content", html)}
                onUploadingChange={handleEditorUploading}
              />
            </Suspense>

            {editorUploading && (
              <p className="mt-3 text-sm text-inksoft">
                Uploading image inside your blog. Publishing is temporarily disabled.
              </p>
            )}
          </div>
        </fieldset>
        {preview && (
          <article className="mt-8 rounded-xl border border-line p-6">
            <p className="text-xs uppercase text-ember">
              {CATEGORY_BY_SLUG[draft.category].label} · Preview
            </p>
            <h1 className="mt-3 font-display text-4xl">{draft.title || "Untitled"}</h1>
            <p className="mt-4 text-inksoft">{draft.subtitle}</p>
            {(previewUrl || safeWebUrl(draft.coverImage)) && (
              <img
                src={previewUrl || safeWebUrl(draft.coverImage)}
                alt={draft.title}
                className="mt-6 w-full rounded-xl"
              />
            )}
            <SafeArticle html={draft.content} />
          </article>
        )}
      </Container>
    </SiteLayout>
  );
}
