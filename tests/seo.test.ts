import { expect, test } from "bun:test";
import { articleUrl, sitemapXml, xmlEscape, articleMetadata } from "../src/lib/seo";
test("canonical URLs and XML escaping", () => {
  expect(articleUrl("hello world")).toBe("https://thefounderblogs.com/post/hello%20world");
  expect(xmlEscape("a&<b>")).toBe("a&amp;&lt;b&gt;");
  expect(sitemapXml([{ slug: "hello", updated_at: "2026-01-01" }])).toContain("/post/hello");
  expect(sitemapXml([])).toContain("/business");
  expect(sitemapXml([])).toContain("/technology");
});
test("article metadata rejects unsafe image URLs", () => {
  const meta = articleMetadata({
    slug: "test",
    title: "Test",
    subtitle: "Description",
    cover_image: "javascript:alert(1)",
    published_at: null,
    updated_at: "2026-01-01",
    content: "<p>Body</p>",
  });
  expect(meta.title).toBe("Test — The Founder");
  expect(meta.image).toBeUndefined();
});
