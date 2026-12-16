/**
 * Canonical site origin used for sitemap, robots and absolute metadata URLs.
 * Set `NEXT_PUBLIC_SITE_URL` (e.g. https://kalptarudesignstudio.com) in
 * production; falls back to `BETTER_AUTH_URL`, then localhost for dev.
 */
export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ??
    process.env.BETTER_AUTH_URL ??
    "http://localhost:3000";

  return raw.replace(/\/+$/, "");
}
