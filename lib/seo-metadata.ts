import type { Metadata } from "next";
import { localizeHref, type AppLocale } from "@/lib/locale-path";

const DEFAULT_SITE_URL = "https://mingpromo.com";
const DEFAULT_OG_IMAGE = "/assets/media/eco-the-roadside.webp";

export function getSiteUrl(): string {
    const raw = (process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL).trim();
    return raw.replace(/\/+$/, "");
}

export function isStagingSite(): boolean {
    if (process.env.ROBOTS_NOINDEX === "true") return true;
    const siteUrl = getSiteUrl().toLowerCase();
    return siteUrl.includes("staging.") || siteUrl.includes("localhost") || siteUrl.includes("127.0.0.1");
}

function normalizePath(path: string): string {
    if (!path || path === "/") return "/";
    return path.startsWith("/") ? path : `/${path}`;
}

function toAbsoluteUrl(pathOrUrl: string): string {
    if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
    const siteUrl = getSiteUrl();
    return `${siteUrl}${normalizePath(pathOrUrl)}`;
}

export interface BuildPageMetadataOptions {
    /** Unprefixed canonical route path, e.g. "/" or "/solutions/the-roadside" */
    path: string;
    locale: AppLocale;
    title: string;
    description: string;
    image?: string | null;
    type?: "website" | "article";
    publishedTime?: Date | string | null;
    modifiedTime?: Date | string | null;
    keywords?: string[];
    noIndex?: boolean;
}

export function buildPageMetadata({
    path,
    locale,
    title,
    description,
    image,
    type = "website",
    publishedTime,
    modifiedTime,
    keywords,
    noIndex = false,
}: BuildPageMetadataOptions): Metadata {
    const cleanPath = normalizePath(path);
    const enPath = localizeHref(cleanPath, "en");
    const idPath = localizeHref(cleanPath, "id");
    const canonicalPath = locale === "id" ? idPath : enPath;

    const canonicalUrl = toAbsoluteUrl(canonicalPath);
    const enUrl = toAbsoluteUrl(enPath);
    const idUrl = toAbsoluteUrl(idPath);
    const ogImageUrl = toAbsoluteUrl(image?.trim() || DEFAULT_OG_IMAGE);

    const publishedIso =
        publishedTime instanceof Date
            ? publishedTime.toISOString()
            : typeof publishedTime === "string" && publishedTime
              ? publishedTime
              : undefined;
    const modifiedIso =
        modifiedTime instanceof Date
            ? modifiedTime.toISOString()
            : typeof modifiedTime === "string" && modifiedTime
              ? modifiedTime
              : undefined;

    const openGraph: Metadata["openGraph"] =
        type === "article"
            ? {
                  type: "article",
                  title,
                  description,
                  url: canonicalUrl,
                  siteName: "MING Promotion",
                  locale: locale === "id" ? "id_ID" : "en_US",
                  alternateLocale: [locale === "id" ? "en_US" : "id_ID"],
                  images: [{ url: ogImageUrl, alt: title }],
                  ...(publishedIso ? { publishedTime: publishedIso } : {}),
                  ...(modifiedIso ? { modifiedTime: modifiedIso } : {}),
              }
            : {
                  type: "website",
                  title,
                  description,
                  url: canonicalUrl,
                  siteName: "MING Promotion",
                  locale: locale === "id" ? "id_ID" : "en_US",
                  alternateLocale: [locale === "id" ? "en_US" : "id_ID"],
                  images: [{ url: ogImageUrl, alt: title }],
              };

    return {
        title,
        description,
        ...(keywords?.length ? { keywords } : {}),
        alternates: {
            canonical: canonicalUrl,
            languages: {
                en: enUrl,
                id: idUrl,
                "x-default": enUrl,
            },
        },
        openGraph,
        twitter: {
            card: "summary_large_image",
            title,
            description,
            images: [ogImageUrl],
        },
        ...(noIndex || isStagingSite()
            ? {
                  robots: {
                      index: false,
                      follow: false,
                  },
              }
            : {
                  robots: {
                      index: true,
                      follow: true,
                  },
              }),
    };
}
