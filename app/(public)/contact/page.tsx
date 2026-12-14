import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { getPublishedSolutionLinks } from "@/lib/solutions";
import { getRequestLocale } from "@/lib/locale-server";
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
  const [config, solutions, solutionLinks, typographyPresets] = await Promise.all([
    getContactPageConfig(),
    prisma.solutionPage.findMany({
      where: { published: true },
      orderBy: [{ order: "asc" }, { badgeText: "asc" }],
      select: { id: true, slug: true, badgeText: true },
    }),
    getPublishedSolutionLinks(),
    getTypographyPresets(),
  ]);

  return (
    <>
      <JsonLd
        data={[
          buildContactPageSchema({
            name: config.seoTitleEn,
            description: config.seoDescriptionEn,
            url: "/contact",
          }),
          buildBreadcrumbSchema([
            { name: "Home", url: "/" },
            { name: "Contact Us", url: "/contact" },
          ]),
        ]}
      />
      <ContactUsView config={config} solutions={solutions} solutionLinks={solutionLinks} typographyPresets={typographyPresets} />
    </>
  );
}
