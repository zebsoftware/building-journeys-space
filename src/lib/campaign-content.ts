export function escapeEmail(value: string) {
  return value.replace(/[&<>"'{}]/g, (char) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
      "{": "&#123;",
      "}": "&#125;",
    };
    return entities[char] ?? char;
  });
}

export function campaignHtml(subject: string, body: string, test = false) {
  const paragraphs = body
    .split(/\n\s*\n/)
    .map((part) => `<p style="line-height:1.7">${escapeEmail(part).replace(/\n/g, "<br>")}</p>`)
    .join("");
  const footer = test
    ? "Test preview — not a subscriber campaign."
    : '<a href="{{{RESEND_UNSUBSCRIBE_URL}}}">Unsubscribe</a>';
  return `<!doctype html><html lang="en"><body style="background:#f8f5ec;color:#26231e;font:16px Arial,sans-serif;padding:20px"><main style="max-width:600px;margin:auto;background:#fffcf5;padding:30px;border:1px solid #ddd4c4"><p style="color:#8c512e;letter-spacing:2px;font-size:12px">THE FOUNDER WEEKLY</p><h1 style="font-family:Georgia,serif">${escapeEmail(subject)}</h1>${paragraphs}<p><a href="https://thefounderblogs.com/">Explore The Founder</a></p><hr><p style="font-size:12px">Everyone has a story worth sharing. · ${footer}</p></main></body></html>`;
}
