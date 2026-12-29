import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { getPublishedSolutionLinks } from "@/lib/solutions";
import { getRequestLocale } from "@/lib/locale-server";
import { localizeHref } from "@/lib/locale-path";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { getTypographyPresets } from "@/lib/typography";
import { getLogoMarqueeSpeed } from "@/lib/logo-marquee-server";
import { getOurClientPageConfig } from "@/app/actions/our-client";
import { getContactPageConfig } from "@/app/actions/contact";
import { OurClientView } from "@/components/public/OurClientView";
import { JsonLd } from "@/components/public/JsonLd";
import { buildBreadcrumbSchema, buildCollectionPageSchema } from "@/lib/seo-schema";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, config] = await Promise.all([getRequestLocale(), getOurClientPageConfig()]);
  const title = (locale === "id" ? config.seoTitleId?.trim() : config.seoTitleEn?.trim()) || config.seoTitleEn;
  const description =
    (locale === "id" ? config.seoDescriptionId?.trim() : config.seoDescriptionEn?.trim()) ||
    config.seoDescriptionEn;
  return buildPageMetadata({
    path: "/our-client",
    locale,
    title,
    description,
    image: config.heroImage,
  });
}

export default async function OurClientPage() {
  const [config, clients, testimonials, rawCaseStudies, contactConfig, solutionLinks, typographyPresets, marqueeSpeed, locale] =
    await Promise.all([
      getOurClientPageConfig(),
      prisma.client.findMany({
        where: { isActive: true },
        orderBy: [{ order: "asc" }, { createdAt: "desc" }],
        select: { id: true, name: true, logoUrl: true },
      }),
      prisma.testimonial.findMany({
        where: { isActive: true },
        orderBy: [{ order: "asc" }, { createdAt: "desc" }],
        select: {
          id: true,
          quote: true,
          quoteEn: true,
          quoteId: true,
          author: true,
          role: true,
          company: true,
          avatarUrl: true,
          rating: true,
          client: { select: { id: true, name: true, logoUrl: true } },
        },
      }),
      prisma.solutionProductCaseStudy.findMany({
        where: { isActive: true },
        orderBy: [{ order: "asc" }],
        take: 9,
        include: {
          product: {
            select: {
              slug: true,
              solutionPage: { select: { slug: true } },
            },
          },
        },
      }),
      getContactPageConfig(),
      getPublishedSolutionLinks(),
      getTypographyPresets(),
      getLogoMarqueeSpeed(),
      getRequestLocale(),
    ]);

  const caseStudies = rawCaseStudies.map((cs) => ({
    id: cs.id,
    slug: cs.slug,
    clientName: cs.clientName,
    titleEn: cs.titleEn,
    titleId: cs.titleId,
    descriptionEn: cs.descriptionEn,
    descriptionId: cs.descriptionId,
    imageUrl: cs.imageUrl,
    productSlug: cs.product?.slug ?? null,
    solutionSlug: cs.product?.solutionPage?.slug ?? "the-movement",
  }));

  return (
    <>
      <JsonLd
        data={[
          buildCollectionPageSchema({
            name: (locale === "id" ? config.seoTitleId?.trim() : config.seoTitleEn?.trim()) || config.seoTitleEn,
            description: (locale === "id" ? config.seoDescriptionId?.trim() : config.seoDescriptionEn?.trim()) || config.seoDescriptionEn,
            url: localizeHref("/our-client", locale),
          }),
          buildBreadcrumbSchema([
            { name: locale === "id" ? "Beranda" : "Home", url: localizeHref("/", locale) },
            { name: locale === "id" ? "Klien Kami" : "Our Client", url: localizeHref("/our-client", locale) },
          ]),
        ]}
      />
      <OurClientView
        config={config}
        clients={clients}
        testimonials={testimonials}
        caseStudies={caseStudies}
        contactConfig={contactConfig}
        solutionLinks={solutionLinks}
        typographyPresets={typographyPresets}
        marqueeSpeedPxPerSec={marqueeSpeed.ourClientSpeedPxPerSec}
      />
    </>
  );
}
