import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CATEGORIES, type CategorySlug } from "@/lib/categories";
import { useEditorialSettings, type EditorialSettings } from "@/lib/editorial";
import { supabase } from "@/integrations/supabase/client";
import type { PostRow } from "@/lib/posts";

export function EditorialAdmin({ posts }: { posts: PostRow[] }) {
  const { data, isError } = useEditorialSettings();
  const qc = useQueryClient();
  const save = useMutation({
    mutationFn: async (patch: Partial<EditorialSettings>) => {
      const { error } = await supabase
        .from("editorial_settings")
        .update(patch)
        .eq("id", true)
        .select("id")
        .single();
      if (error) throw error;
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["editorial-settings"] });
      toast.success("Editorial settings saved");
    },
    onError: () => toast.error("Could not save editorial settings."),
  });
  if (!data)
    return (
      <p className="mt-8 text-sm text-inksoft">
        {isError ? "Editorial settings unavailable." : "Loading editorial settings…"}
      </p>
    );

  function toggle(slug: CategorySlug) {
    if (!data) return;
    const active = data.active_categories;
    const next = active.includes(slug) ? active.filter((item) => item !== slug) : [...active, slug];
    if (!next.length) return;
    save.mutate({ active_categories: next });
  }

  return (
    <section className="mt-12 rounded-2xl border border-line bg-card p-6">
      <h2 className="font-display text-2xl">Homepage &amp; editorial settings</h2>
      <p className="mt-2 text-sm text-inksoft">
        Control discovery without deleting articles or categories.
      </p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {CATEGORIES.map((category) => (
          <label key={category.slug} className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={data.active_categories.includes(category.slug)}
              disabled={
                save.isPending ||
                (data.active_categories.length === 1 &&
                  data.active_categories.includes(category.slug))
              }
              onChange={() => toggle(category.slug)}
            />
            {category.label}
          </label>
        ))}
      </div>
      <label className="mt-6 block text-sm">
        Editor’s pick
        <select
          className="mt-2 block w-full rounded-lg border border-line bg-background p-3"
          value={data.featured_post_id ?? ""}
          disabled={save.isPending}
          onChange={(event) => save.mutate({ featured_post_id: event.target.value || null })}
        >
          <option value="">No featured article</option>
          {data.featured_post_id &&
            !posts.some(
              (post) => post.id === data.featured_post_id && post.status === "published",
            ) && (
              <option value={data.featured_post_id}>
                Current selection (outside latest published list)
              </option>
            )}
          {posts
            .filter((post) => post.status === "published")
            .map((post) => (
              <option key={post.id} value={post.id}>
                {post.title}
              </option>
            ))}
        </select>
      </label>
      <div className="mt-6 flex flex-wrap gap-5 text-sm">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={data.show_newsletter}
            disabled={save.isPending}
            onChange={(event) => save.mutate({ show_newsletter: event.target.checked })}
          />{" "}
          Show newsletter
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={data.show_community}
            disabled={save.isPending}
            onChange={(event) => save.mutate({ show_community: event.target.checked })}
          />{" "}
          Show community invitation
        </label>
      </div>
    </section>
  );
}
