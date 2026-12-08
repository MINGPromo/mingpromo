export type AppLocale = "en" | "id";

/**
 * Extracts locale from a URL pathname (/id/... => "id", otherwise "en").
 */
export function getLocaleFromPathname(pathname: string | null | undefined): AppLocale {
  if (!pathname) return "en";
  return pathname === "/id" || pathname.startsWith("/id/") ? "id" : "en";
}

/**
 * Removes any leading /id or /en segment from a pathname.
 */
export function stripLocalePrefix(pathname: string): string {
  if (pathname === "/id" || pathname === "/en") return "/";
  if (pathname.startsWith("/id/")) return pathname.slice(3);
  if (pathname.startsWith("/en/")) return pathname.slice(3);
  return pathname || "/";
}

const NON_LOCALIZED_PREFIXES = [
  "/dashboard",
  "/login",
  "/api",
  "/assets",
  "/uploads",
  "/_next",
];

/**
 * Prefixes internal public links with /id when locale === "id" and keeps English unprefixed.
 */
export function localizeHref(href: string, locale: AppLocale): string {
  if (!href) return href;
  if (
    href.startsWith("#") ||
    href.startsWith("http://") ||
    href.startsWith("https://") ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:") ||
    !href.startsWith("/")
  ) {
    return href;
  }

  if (NON_LOCALIZED_PREFIXES.some((prefix) => href === prefix || href.startsWith(`${prefix}/`))) {
    return href;
  }

  const clean = stripLocalePrefix(href);
  if (locale === "id") {
    return clean === "/" ? "/id" : `/id${clean}`;
  }
  return clean;
}
