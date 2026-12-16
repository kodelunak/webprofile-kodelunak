import type { AppLocale } from "@/i18n/routing";

export function getSiteUrl(): URL {
  const configuredUrl = process.env.SITE_URL?.trim();
  if (!configuredUrl) {
    throw new Error("SITE_URL must be configured for public SEO URLs.");
  }

  let url: URL;
  try {
    url = new URL(configuredUrl);
  } catch {
    throw new Error("SITE_URL must be a valid absolute URL.");
  }

  if (
    (url.protocol !== "http:" && url.protocol !== "https:") ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  ) {
    throw new Error("SITE_URL must be an HTTP(S) origin without a path or credentials.");
  }

  return url;
}

export function localizedPath(locale: AppLocale, path: string): string {
  return `/${locale}${path === "/" ? "" : path}`;
}

export function absoluteSiteUrl(path: string): string {
  return new URL(path, getSiteUrl()).toString();
}
