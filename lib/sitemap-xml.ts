import { localizeHref } from "@/lib/locale-path";
import { getSiteUrl } from "@/lib/seo-metadata";

export interface SitemapUrlItem {
  loc: string;
  lastmod: Date;
  changefreq: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority: number;
}

export interface SitemapIndexItem {
  loc: string;
  lastmod: Date;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function formatDate(date: Date): string {
  return date.toISOString();
}

export function buildBilingualUrlItems(
  path: string,
  lastmod: Date,
  changefreq: SitemapUrlItem["changefreq"],
  priority: number
): SitemapUrlItem[] {
  const siteUrl = getSiteUrl();
  const enUrl = `${siteUrl}${localizeHref(path, "en")}`;
  const idUrl = `${siteUrl}${localizeHref(path, "id")}`;
  const idPriority = Math.max(0.1, Number((priority - 0.05).toFixed(2)));

  return [
    { loc: enUrl, lastmod, changefreq, priority },
    { loc: idUrl, lastmod, changefreq, priority: idPriority },
  ];
}

export function renderSitemapIndexXml(items: SitemapIndexItem[]): string {
  const body = items
    .map(
      (item) =>
        `  <sitemap>\n` +
        `    <loc>${escapeXml(item.loc)}</loc>\n` +
        `    <lastmod>${formatDate(item.lastmod)}</lastmod>\n` +
        `  </sitemap>`
    )
    .join("\n");

  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    `${body}\n` +
    `</sitemapindex>\n`
  );
}

export function renderUrlSetXml(items: SitemapUrlItem[]): string {
  const body = items
    .map(
      (item) =>
        `  <url>\n` +
        `    <loc>${escapeXml(item.loc)}</loc>\n` +
        `    <lastmod>${formatDate(item.lastmod)}</lastmod>\n` +
        `    <changefreq>${item.changefreq}</changefreq>\n` +
        `    <priority>${item.priority.toFixed(2)}</priority>\n` +
        `  </url>`
    )
    .join("\n");

  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    `${body}\n` +
    `</urlset>\n`
  );
}

export function xmlResponse(xml: string): Response {
  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
