import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Container, SiteLayout } from "@/components/site/SiteLayout";

export function informationHead(title: string, description: string, path: string) {
  const url = `https://thefounderblogs.com${path}`;
  return {
    meta: [
      { title: `${title} | The Founder Blogs` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} | The Founder Blogs` },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}

export function InformationPage({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <SiteLayout>
      <section className="border-b border-line bg-card">
        <Container className="max-w-[960px] py-16 sm:py-24">
          <p className="text-xs uppercase tracking-[0.22em] text-ember">{eyebrow}</p>
          <h1 className="mt-5 max-w-[20ch] font-display text-4xl leading-tight tracking-tight sm:text-6xl">
            {title}
          </h1>
          <p className="mt-6 max-w-[60ch] text-lg leading-relaxed text-inksoft">{description}</p>
        </Container>
      </section>
      <Container className="max-w-[960px] py-12 sm:py-16">{children}</Container>
    </SiteLayout>
  );
}

export function PolicySection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-b border-line py-7 first:pt-0">
      <h2 className="font-display text-2xl tracking-tight">{title}</h2>
      <div className="mt-3 space-y-3 text-sm leading-relaxed text-inksoft sm:text-base">
        {children}
      </div>
    </section>
  );
}

export function PolicyLinks({ writing = false }: { writing?: boolean }) {
  return (
    <p className="mt-4 text-xs leading-relaxed text-inksoft">
      {writing
        ? "Share only content you have permission to publish. Read our "
        : "By continuing, you agree to our "}
      <Link to="/terms" className="underline-link text-foreground">
        Terms
      </Link>
      {" and "}
      <Link to="/privacy" className="underline-link text-foreground">
        Privacy Policy
      </Link>
      .{writing ? " Published posts and uploaded images may be publicly accessible." : ""}
      {writing && (
        <>
          {" Read our "}
          <Link to="/contribute" className="underline-link text-foreground">
            contributor guidelines
          </Link>
          .
        </>
      )}
    </p>
  );
}
