import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { getPublishedSolutionLinks } from "@/lib/solutions";
import { getRequestLocale } from "@/lib/locale-server";
import { localizeHref } from "@/lib/locale-path";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { getTypographyPresets } from "@/lib/typography";
import { solutionOverviewDefaults } from "@/lib/solution-overview-defaults";
import { SolutionOverviewView } from "@/components/public/solutions/SolutionOverviewView";
import { JsonLd } from "@/components/public/JsonLd";
import { buildBreadcrumbSchema, buildCollectionPageSchema } from "@/lib/seo-schema";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, overview] = await Promise.all([
    getRequestLocale(),
    prisma.solutionOverview.findUnique({ where: { id: "default" } }),
  ]);
  const title =
    (locale === "id"
      ? overview?.seoTitleId?.trim() || solutionOverviewDefaults.seoTitleId
      : overview?.seoTitleEn?.trim()) ?? "Our Solution | MING Promotion";
  const description =
    (locale === "id"
      ? overview?.seoDescriptionId?.trim() || solutionOverviewDefaults.seoDescriptionId
      : overview?.seoDescriptionEn?.trim()) ?? solutionOverviewDefaults.seoDescriptionEn;
  return buildPageMetadata({
    path: "/our-solution",
    locale,
    title,
    description,
    image: overview?.heroImage,
  });
}

export default async function OurSolutionPage() {
  const [overview, pages, solutionLinks, settings, typographyPresets, locale] = await Promise.all([
    prisma.solutionOverview.findUnique({ where: { id: "default" } }),
    prisma.solutionPage.findMany({
      where: { published: true },
      orderBy: [{ order: "asc" }, { badgeText: "asc" }],
      select: {
        slug: true,
        badgeText: true,
        navLabelEn: true,
        navLabelId: true,
        overviewHeadlineEn: true,
        overviewHeadlineId: true,
        heroImage: true,
      },
    }),
    getPublishedSolutionLinks(),
    prisma.setting.findMany({ where: { key: { in: ["footer_career_url", "footer_sitemap_url"] } }, select: { key: true, value: true } }),
    getTypographyPresets(),
    getRequestLocale(),
  ]);
  const setting = Object.fromEntries(settings.map((item) => [item.key, item.value.trim()]));
  const activeOverview = overview ?? solutionOverviewDefaults;
  return (
    <>
      <JsonLd
        data={[
          buildCollectionPageSchema({
            name:
              (locale === "id"
                ? activeOverview.seoTitleId?.trim() || solutionOverviewDefaults.seoTitleId
                : activeOverview.seoTitleEn?.trim()) || "Our Solution | MING Promotion",
            description:
              (locale === "id"
                ? activeOverview.seoDescriptionId?.trim() || solutionOverviewDefaults.seoDescriptionId
                : activeOverview.seoDescriptionEn?.trim()) || solutionOverviewDefaults.seoDescriptionEn,
            url: localizeHref("/our-solution", locale),
          }),
          buildBreadcrumbSchema([
            { name: locale === "id" ? "Beranda" : "Home", url: localizeHref("/", locale) },
            { name: locale === "id" ? "Solusi Kami" : "Our Solution", url: localizeHref("/our-solution", locale) },
          ]),
        ]}
      />
      <SolutionOverviewView
        overview={activeOverview}
        cards={pages}
        solutionLinks={solutionLinks}
        footerLinks={{ careerUrl: setting.footer_career_url, sitemapUrl: setting.footer_sitemap_url }}
        typographyPresets={typographyPresets}
      />
    </>
  );
}
