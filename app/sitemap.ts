import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { localizeHref } from "@/lib/locale-path";
import { getSiteUrl } from "@/lib/seo-metadata";

export const dynamic = "force-dynamic";

function buildBilingualEntries(
    siteUrl: string,
    path: string,
    lastModified: Date,
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"],
    priority: number
): MetadataRoute.Sitemap {
    const enUrl = `${siteUrl}${localizeHref(path, "en")}`;
    const idUrl = `${siteUrl}${localizeHref(path, "id")}`;
    const alternates = {
        languages: {
            en: enUrl,
            id: idUrl,
        },
    };

    return [
        { url: enUrl, lastModified, changeFrequency, priority, alternates },
        { url: idUrl, lastModified, changeFrequency, priority: Math.max(0.1, Number((priority - 0.05).toFixed(2))), alternates },
    ];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const siteUrl = getSiteUrl();
    const now = new Date();

    const entries: MetadataRoute.Sitemap = [
        ...buildBilingualEntries(siteUrl, "/", now, "weekly", 1.0),
        ...buildBilingualEntries(siteUrl, "/our-solution", now, "weekly", 0.9),
        ...buildBilingualEntries(siteUrl, "/our-client", now, "weekly", 0.8),
        ...buildBilingualEntries(siteUrl, "/insight", now, "daily", 0.9),
        ...buildBilingualEntries(siteUrl, "/blog", now, "daily", 0.85),
        ...buildBilingualEntries(siteUrl, "/case-study", now, "weekly", 0.85),
        ...buildBilingualEntries(siteUrl, "/about", now, "monthly", 0.7),
        ...buildBilingualEntries(siteUrl, "/contact", now, "monthly", 0.7),
    ];

    try {
        const [solutions, posts] = await Promise.all([
            prisma.solutionPage.findMany({
                where: { published: true },
                select: {
                    slug: true,
                    updatedAt: true,
                    products: {
                        where: { isActive: true, slug: { not: null } },
                        select: {
                            slug: true,
                            caseStudies: {
                                where: { isActive: true },
                                select: { id: true, slug: true },
                            },
                        },
                    },
                },
            }),
            prisma.post.findMany({
                where: { published: true },
                select: { slug: true, updatedAt: true },
            }),
        ]);

        for (const sol of solutions) {
            entries.push(
                ...buildBilingualEntries(siteUrl, `/solutions/${sol.slug}`, sol.updatedAt, "weekly", 0.85)
            );

            if (sol.slug === "the-brain") continue;

            for (const prod of sol.products) {
                if (!prod.slug) continue;
                entries.push(
                    ...buildBilingualEntries(
                        siteUrl,
                        `/solutions/${sol.slug}/${prod.slug}`,
                        sol.updatedAt,
                        "weekly",
                        0.8
                    )
                );

                for (const cs of prod.caseStudies) {
                    const csSlug = cs.slug || cs.id;
                    entries.push(
                        ...buildBilingualEntries(
                            siteUrl,
                            `/case-study/${csSlug}`,
                            sol.updatedAt,
                            "monthly",
                            0.7
                        )
                    );
                }
            }
        }

        for (const post of posts) {
            entries.push(
                ...buildBilingualEntries(siteUrl, `/blog/${post.slug}`, post.updatedAt, "weekly", 0.75)
            );
        }
    } catch {
        // Return static entries if DB is temporarily unreachable
    }

    return entries;
}
