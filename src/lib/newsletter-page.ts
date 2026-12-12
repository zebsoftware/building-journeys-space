import { randomBytes } from "node:crypto";

type State = "confirm" | "success" | "expired" | "error";

export function newsletterPage(state: State, status = 200, token = "") {
  const copy = {
    confirm: {
      title: "Confirming your subscription…",
      body: "We’re getting your subscription ready.",
    },
    success: {
      title: "You’re in.",
      body: "Your subscription to <strong>The Founder Weekly</strong> has been confirmed successfully.",
    },
    expired: {
      title: "This link has expired.",
      body: "Please subscribe again from our homepage to receive a new confirmation email.",
    },
    error: {
      title: "Something went wrong.",
      body: "We couldn't complete your request. Please return to the homepage and try again.",
    },
  }[state];
  const nonce = randomBytes(18).toString("base64");
  const validToken = /^[a-f0-9]{64}$/.test(token);
  const action =
    state === "confirm" && validToken
      ? `<form id="confirmation" method="post" action="/api/newsletter/confirm"><input type="hidden" name="token" value="${token}"><noscript><button type="submit">Confirm my subscription &rarr;</button></noscript></form><script nonce="${nonce}">document.getElementById("confirmation").submit();</script>`
      : '<a class="button" href="/">Back to homepage &rarr;</a>';
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>${copy.title} | The Founder</title><style>
*{box-sizing:border-box}body{margin:0;background:#f8f5ec;color:#26231e;font-family:Arial,sans-serif;min-height:100vh;display:grid;place-items:center;padding:20px}
main{width:100%;max-width:560px;padding:clamp(28px,6vw,56px);background:#fffcf5;border:1px solid #ddd4c4;border-radius:18px;text-align:center}
.brand{display:block;color:#26231e;font:bold 25px Georgia,serif;text-decoration:none;letter-spacing:1px}
.rule{border:0;border-top:1px solid #ddd4c4;margin:24px 0 32px}
.mark{display:grid;place-items:center;width:68px;height:68px;border-radius:50%;background:#f2e6d6;color:#8c512e;font-size:32px;margin:0 auto 24px}
.eyebrow{font-size:11px;letter-spacing:2px;color:#8c512e;font-weight:bold}
h1{font:normal clamp(40px,9vw,64px)/1.05 Georgia,serif;letter-spacing:-1px;margin:16px 0 22px}
p{font-size:16px;line-height:1.7;color:#655d51;margin:0 0 16px}
.button,button{display:inline-block;background:#8c512e;color:#fff;border:0;border-radius:8px;padding:15px 24px;font:bold 15px Arial,sans-serif;text-decoration:none;margin:12px 0;cursor:pointer}
.button:focus-visible,button:focus-visible,a:focus-visible{outline:3px solid #26231e;outline-offset:4px}
footer{margin-top:32px;padding-top:22px;border-top:1px solid #ddd4c4;font:italic 15px Georgia,serif;color:#655d51}
</style></head><body><main><a class="brand" href="/">THE FOUNDER.</a><hr class="rule"><span class="mark" aria-hidden="true">${state === "success" ? "&#10003;" : "&#9993;"}</span><div class="eyebrow">THE FOUNDER WEEKLY</div><h1>${copy.title}</h1><p>${copy.body}</p>${state === "success" ? "<p>You’ll now receive meaningful stories, ideas and discoveries in your inbox.</p>" : ""}${action}<footer>Everyone has a story worth sharing.</footer></main></body></html>`,
    {
      status,
      headers: {
        "Cache-Control": "no-store",
        "Referrer-Policy": "no-referrer",
        "Content-Type": "text/html; charset=utf-8",
        "Content-Security-Policy":
          `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'`,
      },
    },
  );
}
