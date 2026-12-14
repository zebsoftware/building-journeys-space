import { Link } from "@tanstack/react-router";
import { Instagram } from "lucide-react";
import { socialProfiles } from "@/lib/social-profiles";
import { useEditorialCategories } from "@/lib/editorial";

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.53V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 1 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.04-.1z" />
    </svg>
  );
}

const INFORMATION_LINKS = [
  { label: "About", to: "/about" },
  { label: "Contributor guidelines", to: "/contribute" },
  { label: "Contact", to: "/contact" },
  { label: "Privacy", to: "/privacy" },
  { label: "Terms", to: "/terms" },
] as const;

const SOCIALS = [
  { label: "Instagram", href: socialProfiles.instagram, Icon: Instagram },
  { label: "TikTok", href: socialProfiles.tiktok, Icon: TikTokIcon },
];

export function Footer() {
  const categories = useEditorialCategories();
  const quickLinks = [
    { label: "Home", to: "/" as const },
    { label: "Article series", to: "/series" as const },
    ...categories.map((category) => ({ label: category.shortLabel, to: category.path })),
  ];
  return (
    <footer className="border-t border-line bg-background">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="grid grid-cols-2 gap-8 py-10 sm:grid-cols-[1.5fr_1fr_1fr]">
          {/* Brand */}
          <div className="col-span-2 sm:col-span-1">
            <Link
              to="/"
              className="font-display text-2xl font-medium tracking-tight text-foreground"
            >
              The Founder Blogs
            </Link>
            <p className="mt-3 max-w-[30ch] text-sm leading-relaxed text-inksoft">
              Everyone has a story worth sharing.
            </p>
          </div>

          {/* Quick links - single row */}
          <nav aria-label="Footer navigation" className="flex flex-col items-start gap-3">
            <p className="text-xs uppercase tracking-[0.15em] text-inksoft">Explore</p>
            {quickLinks.map(({ label, to }) => (
              <Link
                key={label}
                to={to}
                className="text-[13px] text-inksoft transition-colors hover:text-foreground"
              >
                {label}
              </Link>
            ))}
          </nav>

          <nav aria-label="About and policies" className="flex flex-col items-start gap-3">
            <p className="text-xs uppercase tracking-[0.15em] text-inksoft">Information</p>
            {INFORMATION_LINKS.map(({ label, to }) => (
              <Link
                key={label}
                to={to}
                className="text-[13px] text-inksoft transition-colors hover:text-foreground"
              >
                {label}
              </Link>
            ))}
          </nav>

          {/* Official social profiles */}
          <div className="col-span-2 flex flex-wrap items-center gap-3 sm:col-span-3">
            <span className="text-xs uppercase tracking-[0.15em] text-inksoft">Follow us</span>
            {SOCIALS.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Follow The Founder Blogs on ${label} (opens in a new tab)`}
                title={label}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-sm text-inksoft transition-colors hover:bg-muted hover:text-foreground"
              >
                <Icon className="size-4" aria-hidden="true" />
                {label}
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto max-w-[1200px] px-6 py-3 text-center text-[11px] text-inksoft">
          © {new Date().getFullYear()} The Founder Blogs. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
