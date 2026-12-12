// Email-client-safe HTML: inline styles, table layout and no external image dependencies.
export function newsletterConfirmationEmail(link: URL) {
  const href = link.href
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

  return {
    subject: "One more step — The Founder Weekly",
    text: [
      "THE FOUNDER.",
      "Curiosity looks good on you.",
      "Confirm your subscription for meaningful stories, fresh perspectives and ideas worth sharing.",
      `Confirm your subscription: ${link.href}`,
      "Your confirmation link expires in 24 hours.",
      "If you did not request this email, you can safely ignore it.",
      "Everyone has a story worth sharing.",
      "https://thefounderblogs.com/privacy",
    ].join("\n\n"),
    html: `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<title>Confirm your newsletter subscription</title>
</head>
<body style="margin:0;padding:0;background:#ede9df;color:#26231e;-webkit-text-size-adjust:100%;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">One more step to meaningful stories and fresh perspectives in your inbox.</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#ede9df;">
<tr><td align="center" style="padding:32px 12px;">
<!--[if mso]><table role="presentation" width="580" align="center"><tr><td><![endif]-->
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:580px;background:#fffcf5;border:1px solid #d9cfc0;border-radius:16px;">
<tr><td align="center" style="padding:30px 24px 24px;border-bottom:1px solid #d9cfc0;">
<a href="https://thefounderblogs.com/" style="font-family:Georgia,'Times New Roman',serif;font-size:29px;font-weight:bold;letter-spacing:1px;color:#26231e;text-decoration:none;">THE FOUNDER.</a>
<p style="margin:10px 0 0;font-family:Arial,sans-serif;font-size:10px;line-height:17px;letter-spacing:1.4px;color:#716557;">STORIES &middot; LEARNING &middot; IDEAS &middot; PEOPLE</p>
</td></tr>
<tr><td align="center" style="padding:36px 26px 32px;">
<table role="presentation" cellspacing="0" cellpadding="0" border="0"><tr><td align="center" width="64" height="64" style="background:#f2e6d6;border-radius:32px;font-family:Georgia,serif;font-size:30px;color:#8c512e;">&#9993;</td></tr></table>
<p style="margin:24px 0 12px;font-family:Arial,sans-serif;font-size:11px;font-weight:bold;letter-spacing:2px;color:#8c512e;">THE FOUNDER WEEKLY</p>
<h1 style="margin:0 0 18px;font-family:Georgia,'Times New Roman',serif;font-size:34px;line-height:1.16;font-weight:normal;letter-spacing:-0.5px;color:#26231e;">Curiosity looks<br>good on you.</h1>
<p style="margin:0 0 14px;font-family:Arial,sans-serif;font-size:16px;line-height:26px;color:#655d51;">You're one step away from a little inspiration in your inbox.</p>
<p style="margin:0 0 28px;font-family:Arial,sans-serif;font-size:15px;line-height:25px;color:#655d51;">Confirm your subscription to discover meaningful stories, fresh perspectives and ideas worth sharing.</p>
<table role="presentation" cellspacing="0" cellpadding="0" border="0"><tr><td align="center" bgcolor="#8c512e" style="border-radius:7px;background:#8c512e;"><a href="${href}" style="display:inline-block;padding:16px 24px;font-family:Arial,sans-serif;font-size:15px;line-height:22px;font-weight:bold;color:#ffffff;text-decoration:none;border:1px solid #8c512e;border-radius:7px;">Confirm my subscription &rarr;</a></td></tr></table>
<p style="margin:17px 0 0;font-family:Arial,sans-serif;font-size:12px;line-height:20px;color:#716557;">Your confirmation link expires in 24 hours.</p>
<p style="margin:8px 0 0;font-family:Arial,sans-serif;font-size:12px;line-height:20px;color:#716557;">Button not working? <a href="${href}" style="color:#8c512e;text-decoration:underline;">Open the confirmation link</a>.</p>
</td></tr>
<tr><td align="center" style="padding:25px 24px 30px;border-top:1px solid #d9cfc0;">
<p style="margin:0 0 16px;font-family:Georgia,'Times New Roman',serif;font-size:17px;line-height:25px;font-style:italic;color:#26231e;">Everyone has a story worth sharing.</p>
<p style="margin:0 0 12px;font-family:Arial,sans-serif;font-size:12px;line-height:20px;color:#716557;">If you didn't request this email, you can safely ignore it.</p>
<p style="margin:0;font-family:Arial,sans-serif;font-size:12px;line-height:20px;"><a href="https://thefounderblogs.com/" style="color:#716557;text-decoration:underline;">thefounderblogs.com</a> &middot; <a href="https://thefounderblogs.com/privacy" style="color:#716557;text-decoration:underline;">Privacy policy</a></p>
</td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table>
</body>
</html>`,
  };
}
