import { expect, test } from "bun:test";
import { campaignHtml } from "../src/lib/campaign-content";

test("campaign content escapes markup and includes provider unsubscribe placeholder", () => {
  const html = campaignHtml("<script>", "{{{FIRST_NAME}}}");
  expect(html).not.toContain("<script>");
  expect(html).not.toContain("{{{FIRST_NAME}}}");
  expect(html).toContain("{{{RESEND_UNSUBSCRIBE_URL}}}");
});

test("test email does not include a live unsubscribe placeholder", () => {
  expect(campaignHtml("Test", "Preview", true)).not.toContain("{{{RESEND_UNSUBSCRIBE_URL}}}");
});
