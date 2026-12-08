/** Only absolute web URLs are accepted from user content. */
export function safeWebUrl(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  const candidate = value.trim();
  if (Array.from(candidate).some((char) => char.charCodeAt(0) <= 32 || char.charCodeAt(0) === 127))
    return undefined;
  try {
    const url = new URL(candidate);
    if ((url.protocol !== "https:" && url.protocol !== "http:") || url.username || url.password)
      return undefined;
    return url.href;
  } catch {
    return undefined;
  }
}
