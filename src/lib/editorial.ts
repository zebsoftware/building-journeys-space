import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { CATEGORY_BY_SLUG, LAUNCH_CATEGORY_SLUGS, type CategorySlug } from "./categories";

export type EditorialSettings = {
  active_categories: CategorySlug[];
  featured_post_id: string | null;
  show_newsletter: boolean;
  show_community: boolean;
};

export const DEFAULT_EDITORIAL: EditorialSettings = {
  active_categories: [...LAUNCH_CATEGORY_SLUGS],
  featured_post_id: null,
  show_newsletter: true,
  show_community: true,
};

export function editorialCategories(slugs: readonly CategorySlug[]) {
  return [...new Set(slugs)].map((slug, index) => ({
    ...CATEGORY_BY_SLUG[slug],
    index: String(index + 1).padStart(2, "0"),
    shortLabel:
      slug === "stories"
        ? "Stories"
        : slug === "learning"
          ? "Learning"
          : CATEGORY_BY_SLUG[slug].shortLabel,
  }));
}

export function useEditorialSettings() {
  return useQuery({
    queryKey: ["editorial-settings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("editorial_settings")
        .select("active_categories,featured_post_id,show_newsletter,show_community")
        .eq("id", true)
        .single();
      if (error) throw error;
      return data;
    },
    staleTime: 120_000,
  });
}

export function useEditorialCategories() {
  const { data } = useEditorialSettings();
  return editorialCategories(data?.active_categories ?? DEFAULT_EDITORIAL.active_categories);
}
