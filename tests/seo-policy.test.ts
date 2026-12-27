import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SafeArticle } from "../src/components/site/SafeArticle";
import { sitemapEntriesXml } from "../src/lib/seo";
import {
  activeCategoryPaths,
  articleDocumentPolicy,
  articleLastModified,
  categoryDocumentPolicy,
  privatePage,
  validArticleSlug,
} from "../src/lib/seo-policy";

test("article body is rendered on server without raw untrusted HTML", () => {
  const html = renderToStaticMarkup(
    createElement(SafeArticle, {
      html: '<p onclick="alert(1)">Visible &amp; safe <strong>text</strong></p><script>bad()</script><svg><text>bad</text></svg><a href="jav&#x61;script:alert(1)">unsafe link</a><a href="/post/next">Next article</a>',
    }),
  );
  expect(html).toContain("Visible &amp; safe <strong>text</strong>");
  expect(html).toContain('href="/post/next"');
  expect(html).not.toContain("onclick");
  expect(html).not.toContain("bad()");
  expect(html).not.toContain("javascript:");
  expect(html).not.toContain("<svg");
});

test("accurate statuses and hidden categories", () => {
  expect(articleDocumentPolicy("missing")).toEqual({ status: 404, noindex: true });
  expect(articleDocumentPolicy("unavailable")).toEqual({ status: 503 });
  expect(articleDocumentPolicy("published")).toEqual({});
  expect(categoryDocumentPolicy("creativity", ["technology"], true)).toEqual({ noindex: true });
  expect(categoryDocumentPolicy("technology", ["technology"], true)).toEqual({});
  expect(categoryDocumentPolicy("technology", null, true)).toEqual({ status: 503 });
  expect(privatePage("/edit/123")).toBe(true);
  expect(privatePage("/post/editing")).toBe(false);
  expect(activeCategoryPaths(["technology", "stories", "unknown"])).toEqual([
    "/stories",
    "/technology",
  ]);
});

test("lastmod comes from publication or editorial change, not traffic counters", () => {
  const published_at = "2026-12-17T12:00:00Z";
  expect(articleLastModified({ published_at })).toBe("2026-12-17T12:00:00.000Z");
  expect(articleLastModified({ published_at, content_updated_at: "2026-12-25T12:00:00Z" })).toBe(
    "2026-12-25T12:00:00.000Z",
  );
  expect(articleLastModified({ published_at: "invalid" })).toBeUndefined();
  const xml = sitemapEntriesXml([
    { path: "/technology" },
    { path: "/post/a%26b", lastmod: "2026-12-25T12:00:00Z" },
  ]);
  expect(xml).toContain("<lastmod>2026-12-25T12:00:00.000Z</lastmod>");
  expect(xml).not.toContain("/creativity");
  expect(validArticleSlug("../bad")).toBe(false);
  expect(validArticleSlug("a-good-story")).toBe(true);
});
