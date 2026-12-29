import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { getAboutPageData } from "@/app/actions/about";
import { getPublishedSolutionLinks } from "@/lib/solutions";
import { getRequestLocale } from "@/lib/locale-server";
import { localizeHref } from "@/lib/locale-path";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { getTypographyPresets } from "@/lib/typography";
import { AboutPageView } from "@/components/public/AboutPageView";
import { JsonLd } from "@/components/public/JsonLd";
import { buildBreadcrumbSchema, buildCollectionPageSchema } from "@/lib/seo-schema";
import type { FaqCategoryInput } from "@/lib/solution-types";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, { config }] = await Promise.all([getRequestLocale(), getAboutPageData()]);
  const title = (locale === "id" ? config.seoTitleId?.trim() : config.seoTitleEn?.trim()) || config.seoTitleEn;
  const description =
    (locale === "id" ? config.seoDescriptionId?.trim() : config.seoDescriptionEn?.trim()) ||
    config.seoDescriptionEn;
  return buildPageMetadata({
    path: "/about",
    locale,
    title,
    description,
    image: config.heroImage,
  });
}

export default async function AboutPage() {
  const [{ config, milestones, jobs }, solutionLinks, settings, typographyPresets, rawFaqs, locale] =
    await Promise.all([
      getAboutPageData(),
      getPublishedSolutionLinks(),
      prisma.setting.findMany({
        where: { key: { in: ["footer_career_url", "footer_sitemap_url"] } },
        select: { key: true, value: true },
      }),
      getTypographyPresets(),
      prisma.faqCategory.findMany({
        where: { scope: "GLOBAL" },
        orderBy: { order: "asc" },
        include: { items: { where: { isActive: true }, orderBy: { order: "asc" } } },
      }),
      getRequestLocale(),
    ]);

  const setting = Object.fromEntries(settings.map((item) => [item.key, item.value.trim()]));
  const globalFaqs = rawFaqs as unknown as FaqCategoryInput[];

  return (
    <>
      <JsonLd
        data={[
          buildCollectionPageSchema({
            name: (locale === "id" ? config.seoTitleId?.trim() : config.seoTitleEn?.trim()) || config.seoTitleEn,
            description: (locale === "id" ? config.seoDescriptionId?.trim() : config.seoDescriptionEn?.trim()) || config.seoDescriptionEn,
            url: localizeHref("/about", locale),
          }),
          buildBreadcrumbSchema([
            { name: locale === "id" ? "Beranda" : "Home", url: localizeHref("/", locale) },
            { name: locale === "id" ? "Tentang Kami" : "About", url: localizeHref("/about", locale) },
          ]),
        ]}
      />
      <AboutPageView
        config={config}
        milestones={milestones}
        jobs={jobs}
        solutionLinks={solutionLinks}
        typographyPresets={typographyPresets}
        faqCategories={globalFaqs}
        careerHref={setting.footer_career_url || undefined}
        sitemapHref={setting.footer_sitemap_url || undefined}
      />
    </>
  );
}
