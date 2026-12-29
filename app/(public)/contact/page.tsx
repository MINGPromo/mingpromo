import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { getPublishedSolutionLinks } from "@/lib/solutions";
import { getRequestLocale } from "@/lib/locale-server";
import { localizeHref } from "@/lib/locale-path";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { getTypographyPresets } from "@/lib/typography";
import { getContactPageConfig } from "@/app/actions/contact";
import { ContactUsView } from "@/components/public/ContactUsView";
import { JsonLd } from "@/components/public/JsonLd";
import { buildBreadcrumbSchema, buildContactPageSchema } from "@/lib/seo-schema";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, config] = await Promise.all([getRequestLocale(), getContactPageConfig()]);
  const title = (locale === "id" ? config.seoTitleId?.trim() : config.seoTitleEn?.trim()) || config.seoTitleEn;
  const description =
    (locale === "id" ? config.seoDescriptionId?.trim() : config.seoDescriptionEn?.trim()) ||
    config.seoDescriptionEn;
  return buildPageMetadata({
    path: "/contact",
    locale,
    title,
    description,
    image: config.heroImage,
  });
}

export default async function ContactPage() {
  const [config, solutions, solutionLinks, typographyPresets, locale] = await Promise.all([
    getContactPageConfig(),
    prisma.solutionPage.findMany({
      where: { published: true },
      orderBy: [{ order: "asc" }, { badgeText: "asc" }],
      select: { id: true, slug: true, badgeText: true },
    }),
    getPublishedSolutionLinks(),
    getTypographyPresets(),
    getRequestLocale(),
  ]);

  return (
    <>
      <JsonLd
        data={[
          buildContactPageSchema({
            name: (locale === "id" ? config.seoTitleId?.trim() : config.seoTitleEn?.trim()) || config.seoTitleEn,
            description: (locale === "id" ? config.seoDescriptionId?.trim() : config.seoDescriptionEn?.trim()) || config.seoDescriptionEn,
            url: localizeHref("/contact", locale),
          }),
          buildBreadcrumbSchema([
            { name: locale === "id" ? "Beranda" : "Home", url: localizeHref("/", locale) },
            { name: locale === "id" ? "Hubungi Kami" : "Contact Us", url: localizeHref("/contact", locale) },
          ]),
        ]}
      />
      <ContactUsView config={config} solutions={solutions} solutionLinks={solutionLinks} typographyPresets={typographyPresets} />
    </>
  );
}
