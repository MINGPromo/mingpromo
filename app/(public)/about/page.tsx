import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { getPublishedSolutionLinks } from "@/lib/solutions";
import { getTypographyPresets } from "@/lib/typography";
import { AboutPageView } from "@/components/public/AboutPageView";
import { JsonLd } from "@/components/public/JsonLd";
import { buildBreadcrumbSchema, buildCollectionPageSchema } from "@/lib/seo-schema";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us | MING Promotion",
  description:
    "Since 1999, MING Media Promotion has been connecting brands with audiences across Indonesia through innovative OOH, DOOH, mobile LED, and experiential media.",
  openGraph: {
    title: "About Us | MING Promotion",
    description:
      "Since 1999, MING Media Promotion has been connecting brands with audiences across Indonesia through innovative OOH, DOOH, mobile LED, and experiential media.",
  },
};

export default async function AboutPage() {
  const [solutionLinks, settings, typographyPresets] = await Promise.all([
    getPublishedSolutionLinks(),
    prisma.setting.findMany({
      where: { key: { in: ["footer_career_url", "footer_sitemap_url"] } },
      select: { key: true, value: true },
    }),
    getTypographyPresets(),
  ]);

  const setting = Object.fromEntries(settings.map((item) => [item.key, item.value.trim()]));

  return (
    <>
      <JsonLd
        data={[
          buildCollectionPageSchema({
            name: "About Us | MING Promotion",
            description:
              "Since 1999, MING Media Promotion has been connecting brands with audiences across Indonesia through innovative OOH & DOOH.",
            url: "/about",
          }),
          buildBreadcrumbSchema([
            { name: "Home", url: "/" },
            { name: "About", url: "/about" },
          ]),
        ]}
      />
      <AboutPageView
        solutionLinks={solutionLinks}
        typographyPresets={typographyPresets}
        careerHref={setting.footer_career_url || undefined}
        sitemapHref={setting.footer_sitemap_url || undefined}
      />
    </>
  );
}
