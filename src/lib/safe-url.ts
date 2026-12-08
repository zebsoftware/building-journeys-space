/** Only absolute web URLs are accepted from user content. */
export function safeWebUrl(value: string | null | undefined): string | undefined {
  if (!value || /[\u0000-\u0020\u007f]/.test(value.trim())) return undefined;
  try {
    const url = new URL(value.trim());
    if ((url.protocol !== "https:" && url.protocol !== "http:") || url.username || url.password) return undefined;
    return url.href;
  } catch {
    return undefined;
  }
}
