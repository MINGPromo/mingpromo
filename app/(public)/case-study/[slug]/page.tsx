import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasValidDashboardSession } from "@/lib/dashboard-auth";
import { prisma } from "@/lib/db";
import { getPublishedSolutionLinks } from "@/lib/solutions";
import { getRequestLocale } from "@/lib/locale-server";
import { localizeHref } from "@/lib/locale-path";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { getTypographyPresets } from "@/lib/typography";
import { buildCaseStudyContentHtml } from "@/lib/insight-data";
import { BlogDetailView } from "@/components/public/BlogDetailView";
import { JsonLd } from "@/components/public/JsonLd";
import { buildArticleSchema, buildBreadcrumbSchema } from "@/lib/seo-schema";

interface CaseStudyDetailProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}

export const dynamic = "force-dynamic";

async function findCaseStudyBySlug(slug: string) {
  return prisma.solutionProductCaseStudy.findFirst({
    where: {
      OR: [{ slug }, { id: slug }],
    },
    include: {
      author: { select: { name: true } },
      product: {
        select: {
          id: true,
          slug: true,
          nameEn: true,
          nameId: true,
          detailHeroImage: true,
          solutionPage: {
            select: {
              id: true,
              slug: true,
              badgeText: true,
              published: true,
              heroImage: true,
              seoDescriptionEn: true,
              seoDescriptionId: true,
            },
          },
        },
      },
    },
  });
}

export async function generateMetadata({
  params,
}: Pick<CaseStudyDetailProps, "params">): Promise<Metadata> {
  const [{ slug }, locale] = await Promise.all([params, getRequestLocale()]);
  const study = await findCaseStudyBySlug(slug);
  const page = study?.product?.solutionPage;
  if (!study || !page || !page.published || !study.isActive) return {};

  const title =
    locale === "id"
      ? study.seoTitleId?.trim() || study.seoTitleEn?.trim() || `${study.titleId || study.titleEn} | Studi Kasus | MING Media Promotion`
      : study.seoTitleEn?.trim() || `${study.titleEn} | Case Study | MING Media Promotion`;
  const description =
    locale === "id"
      ? study.seoDescriptionId?.trim() || study.descriptionId || study.seoDescriptionEn?.trim() || study.descriptionEn || page.seoDescriptionId
      : study.seoDescriptionEn?.trim() || study.descriptionEn || page.seoDescriptionEn;
  const image = study.imageUrl || study.product.detailHeroImage || page.heroImage;

  const canonicalSlug = study.slug || study.id;

  return buildPageMetadata({
    path: `/case-study/${canonicalSlug}`,
    locale,
    title,
    description,
    image,
    type: "article",
    publishedTime: study.createdAt,
    modifiedTime: study.updatedAt,
  });
}

export default async function CaseStudyDetailPage({
  params,
  searchParams,
}: CaseStudyDetailProps) {
  const [{ slug }, query] = await Promise.all([
    params,
    searchParams,
  ]);

  const [study, hasSession] = await Promise.all([
    findCaseStudyBySlug(slug),
    query.preview === "1" ? hasValidDashboardSession() : Promise.resolve(false),
  ]);
  const page = study?.product?.solutionPage;
  const isPreview = query.preview === "1" && hasSession;

  if (!study || !page || (!page.published && !isPreview) || (!study.isActive && !isPreview)) {
    notFound();
  }

  const [relatedStudies, solutionLinks, typographyPresets, locale] = await Promise.all([
    prisma.solutionProductCaseStudy.findMany({
      where: {
        isActive: true,
        id: { not: study.id },
      },
      orderBy: [{ createdAt: "desc" }, { order: "asc" }],
      take: 3,
      select: {
        id: true,
        titleEn: true,
        titleId: true,
        slug: true,
        descriptionEn: true,
        descriptionId: true,
        imageUrl: true,
        product: {
          select: {
            solutionPage: {
              select: { id: true, slug: true, badgeText: true },
            },
          },
        },
      },
    }),
    getPublishedSolutionLinks(),
    getTypographyPresets(),
    getRequestLocale(),
  ]);

  const resolvedSlug = study.slug || study.id;
  const localizedTitle = locale === "id" ? study.titleId || study.titleEn : study.titleEn;
  const localizedSeoTitle =
    locale === "id"
      ? study.seoTitleId?.trim() || localizedTitle
      : study.seoTitleEn?.trim() || study.titleEn;
  const localizedDescription =
    locale === "id"
      ? study.seoDescriptionId?.trim() || study.descriptionId || study.seoDescriptionEn?.trim() || study.descriptionEn || page.seoDescriptionId
      : study.seoDescriptionEn?.trim() || study.descriptionEn || page.seoDescriptionEn;

  return (
    <>
      <JsonLd
        data={[
          buildArticleSchema({
            headline: localizedSeoTitle,
            description: localizedDescription,
            url: localizeHref(`/case-study/${resolvedSlug}`, locale),
            datePublished: study.createdAt,
            dateModified: study.updatedAt,
            authorName: study.author?.name || study.clientName || "MING Editorial",
            image: study.imageUrl || study.product.detailHeroImage || page.heroImage,
            type: "Article",
          }),
          buildBreadcrumbSchema([
            { name: locale === "id" ? "Beranda" : "Home", url: localizeHref("/", locale) },
            { name: locale === "id" ? "Wawasan" : "Insight", url: localizeHref("/insight", locale) },
            { name: locale === "id" ? "Studi Kasus" : "Case Studies", url: localizeHref("/case-study", locale) },
            {
              name: localizedTitle,
              url: localizeHref(`/case-study/${resolvedSlug}`, locale),
            },
          ]),
        ]}
      />
      <BlogDetailView
        post={{
          id: study.id,
          title: localizedTitle,
          slug: resolvedSlug,
          content: buildCaseStudyContentHtml(study),
          excerpt: (locale === "id" ? study.descriptionId || study.descriptionEn : study.descriptionEn) || null,
          coverImage: study.imageUrl || null,
          createdAt: study.createdAt.toISOString(),
          authorName: study.author?.name || study.clientName || "MING Editorial",
          solutionPage: {
            id: page.id,
            slug: page.slug,
            badgeText: page.badgeText,
          },
        }}
        relatedPosts={relatedStudies.map((item) => {
          const itemSlug = item.slug || item.id;
          return {
            id: item.id,
            title: locale === "id" ? item.titleId || item.titleEn : item.titleEn,
            slug: itemSlug,
            href: `/case-study/${encodeURIComponent(itemSlug)}`,
            excerpt: (locale === "id" ? item.descriptionId || item.descriptionEn : item.descriptionEn) || null,
            coverImage: item.imageUrl || null,
            solutionPage: item.product?.solutionPage || null,
          };
        })}
        solutionLinks={solutionLinks}
        typographyPresets={typographyPresets}
        activeNav="insight"
        backHref="/case-study"
        backLabelEn="Back to Case Studies"
        backLabelId="Kembali ke Studi Kasus"
        relatedHeadingEn="More Case Studies"
        relatedHeadingId="Studi Kasus Lainnya"
        relatedAllHref="/case-study"
        relatedAllLabelEn="View All Case Studies →"
        relatedAllLabelId="Lihat Semua Studi Kasus →"
      />
    </>
  );
}
