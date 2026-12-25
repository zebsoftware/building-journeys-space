export type CategorySlug =
  | "stories"
  | "learning"
  | "creativity"
  | "ideas"
  | "journeys"
  | "business"
  | "people"
  | "technology";

export type CategoryMeta = {
  slug: CategorySlug;
  index: string;
  label: string;
  shortLabel: string;
  tagline: string;
  path: `/${CategorySlug}`;
  blurb: string;
  topics: string[];
};

export const CATEGORIES: CategoryMeta[] = [
  {
    slug: "stories",
    index: "01",
    label: "Life & Stories",
    shortLabel: "Life",
    tagline: "Share the moments that made you.",
    path: "/stories",
    blurb:
      "University life, relationships, friendship, family, travel, humor, real experiences and clearly labeled fiction.",
    topics: [
      "University Life",
      "Love & Relationships",
      "Friendship",
      "Family",
      "Travel",
      "Real Stories",
      "Humor",
      "Fiction",
    ],
  },
  {
    slug: "learning",
    index: "02",
    label: "Learning & Growth",
    shortLabel: "Growth",
    tagline: "Share what life has taught you.",
    path: "/learning",
    blurb: "Books, education, skills, psychology, mindset and personal development.",
    topics: [
      "Books",
      "Life Lessons",
      "Mindset",
      "Education",
      "Psychology",
      "Productivity",
      "Skills",
      "Self-improvement",
    ],
  },
  {
    slug: "creativity",
    index: "03",
    label: "Creativity",
    shortLabel: "Creativity",
    tagline: "Show what you create.",
    path: "/creativity",
    blurb: "Photography, paintings, poetry, sketches, design, music and creative projects.",
    topics: [
      "Painting",
      "Photography",
      "Poetry",
      "Sketching",
      "Design",
      "Music",
      "Filmmaking",
      "Digital Art",
    ],
  },
  {
    slug: "ideas",
    index: "04",
    label: "Ideas & Perspectives",
    shortLabel: "Ideas",
    tagline: "Think differently. Ask better questions.",
    path: "/ideas",
    blurb:
      "Thought-provoking ideas, philosophy, human behaviour, societal questions and different ways of understanding the world.",
    topics: [
      "What If?",
      "Opinions",
      "Philosophy",
      "Society",
      "Culture",
      "Ethics",
      "Human Behaviour",
      "Debates",
    ],
  },
  {
    slug: "journeys",
    index: "05",
    label: "Journeys",
    shortLabel: "Journeys",
    tagline: "Document the process, not just the destination.",
    path: "/journeys",
    blurb: "Personal projects, career paths, learning, challenges and ongoing transformations.",
    topics: [
      "Career",
      "Fitness",
      "Learning",
      "Building in Public",
      "Personal Growth",
      "Travel",
      "Challenges",
    ],
  },
  {
    slug: "business",
    index: "06",
    label: "Business & Startups",
    shortLabel: "Business",
    tagline: "Understand how ideas become businesses.",
    path: "/business",
    blurb:
      "Business models, startup failures, entrepreneurship, leadership and evidence-based case studies.",
    topics: [
      "Startups",
      "Business Models",
      "Failure Stories",
      "Case Studies",
      "Marketing",
      "Leadership",
      "Entrepreneurship",
      "Finance",
    ],
  },
  {
    slug: "people",
    index: "07",
    label: "People & Legacies",
    shortLabel: "People",
    tagline: "Discover the lives behind the achievements.",
    path: "/people",
    blurb: "Biographies, scientists, artists, entrepreneurs, athletes and unsung heroes.",
    topics: [
      "Entrepreneurs",
      "Scientists",
      "Artists",
      "Athletes",
      "Innovators",
      "Historical Figures",
      "Unsung Heroes",
    ],
  },
  {
    slug: "technology",
    index: "08",
    label: "Technology & Innovation",
    shortLabel: "Technology",
    tagline: "Explore the ideas and tools shaping tomorrow.",
    path: "/technology",
    blurb:
      "Artificial intelligence, emerging technologies, robotics, inventions, scientific breakthroughs and the people building them.",
    topics: [
      "Artificial Intelligence",
      "Robotics",
      "Software",
      "Technology Companies",
      "Inventions",
      "Science",
      "Emerging Technology",
      "Future of Work",
    ],
  },
];

export const CATEGORY_BY_SLUG = Object.fromEntries(
  CATEGORIES.map((category) => [category.slug, category]),
) as Record<CategorySlug, CategoryMeta>;

export function categoryLabel(slug: string): string {
  return CATEGORY_BY_SLUG[slug as CategorySlug]?.label ?? slug;
}

/** Launch navigation only. All legacy category identifiers and URLs remain supported. */
export const LAUNCH_CATEGORY_SLUGS = ["stories", "learning", "ideas", "people"] as const;
export const LAUNCH_CATEGORIES = LAUNCH_CATEGORY_SLUGS.map((slug, index) => ({
  ...CATEGORY_BY_SLUG[slug],
  slug,
  index: String(index + 1).padStart(2, "0"),
  shortLabel:
    slug === "stories"
      ? "Stories"
      : slug === "learning"
        ? "Learning"
        : CATEGORY_BY_SLUG[slug].shortLabel,
}));
