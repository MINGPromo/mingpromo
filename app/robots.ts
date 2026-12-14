import type { MetadataRoute } from "next";
import { getSiteUrl, isStagingSite } from "@/lib/seo-metadata";

export default function robots(): MetadataRoute.Robots {
    if (isStagingSite()) {
        return {
            rules: {
                userAgent: "*",
                disallow: "/",
            },
        };
    }

    const siteUrl = getSiteUrl();
    return {
        rules: {
            userAgent: "*",
            allow: "/",
            disallow: ["/dashboard/", "/login", "/api/"],
        },
        sitemap: `${siteUrl}/sitemap.xml`,
    };
}
