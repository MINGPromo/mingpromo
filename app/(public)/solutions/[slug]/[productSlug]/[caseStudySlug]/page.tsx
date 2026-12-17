import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getPublishedSolutionLinks } from "@/lib/solutions";
import { getRequestLocale } from "@/lib/locale-server";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { getTypographyPresets } from "@/lib/typography";
import { BlogDetailView } from "@/components/public/BlogDetailView";
import { JsonLd } from "@/components/public/JsonLd";
import { buildArticleSchema, buildBreadcrumbSchema } from "@/lib/seo-schema";

interface CaseStudyRouteProps {
  params: Promise<{ slug: string; productSlug: string; caseStudySlug: string }>;
  searchParams: Promise<{ preview?: string }>;
}

export const dynamic = "force-dynamic";

function buildCaseStudyContent(study: {
  content?: string | null;
  storyLeadEn?: string | null;
  descriptionEn: string;
  challengeBodyEn?: string | null;
  solutionBodyEn?: string | null;
  outcomesDescEn?: string | null;
}): string {
  if (study.content && study.content.trim()) return study.content;
  const parts: string[] = [];
  if (study.storyLeadEn || study.descriptionEn) {
    parts.push(`<p>${study.storyLeadEn || study.descriptionEn}</p>`);
  }
  if (study.challengeBodyEn) {
    parts.push(`<h2>Challenge</h2><p>${study.challengeBodyEn}</p>`);
  }
  if (study.solutionBodyEn) {
    parts.push(`<h2>Solution</h2><p>${study.solutionBodyEn}</p>`);
  }
  if (study.outcomesDescEn) {
    parts.push(`<h2>Outcomes</h2><p>${study.outcomesDescEn}</p>`);
  }
  return parts.join("") || `<p>${study.descriptionEn}</p>`;
}

async function findCaseStudy(slug: string, productSlug: string, caseStudySlug: string) {
  return prisma.solutionProductCaseStudy.findFirst({
    where: {
      OR: [{ slug: caseStudySlug }, { id: caseStudySlug }],
      product: {
        slug: productSlug,
        solutionPage: { slug },
      },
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
}: Pick<CaseStudyRouteProps, "params">): Promise<Metadata> {
  const [{ slug, productSlug, caseStudySlug }, locale] = await Promise.all([
    params,
    getRequestLocale(),
  ]);
  const study = await findCaseStudy(slug, productSlug, caseStudySlug);
  const page = study?.product?.solutionPage;
  if (!study || !page || !page.published || !study.isActive) return {};

  const title =
    study.seoTitleEn?.trim() ||
    `${study.titleEn} | ${study.product.nameEn} | MING Media Promotion`;
  const description =
    study.seoDescriptionEn?.trim() || study.descriptionEn || page.seoDescriptionEn;
  const image = study.imageUrl || study.product.detailHeroImage || page.heroImage;

  return buildPageMetadata({
    path: `/solutions/${slug}/${productSlug}/${caseStudySlug}`,
    locale,
    title,
    description,
    image,
    type: "article",
    publishedTime: study.createdAt,
    modifiedTime: study.updatedAt,
  });
}

export default async function CaseStudyRoute({ params, searchParams }: CaseStudyRouteProps) {
  const [{ slug, productSlug, caseStudySlug }, query, cookieStore] = await Promise.all([
    params,
    searchParams,
    cookies(),
  ]);

  const study = await findCaseStudy(slug, productSlug, caseStudySlug);
  const page = study?.product?.solutionPage;
  const isPreview = query.preview === "1" && cookieStore.get("ming_session")?.value === "true";

  if (!study || !page || (!page.published && !isPreview) || (!study.isActive && !isPreview)) {
    notFound();
  }

  const [relatedStudies, solutionLinks, typographyPresets] = await Promise.all([
    prisma.solutionProductCaseStudy.findMany({
      where: {
        isActive: true,
        id: { not: study.id },
        productId: study.product.id,
      },
      orderBy: [{ createdAt: "desc" }, { order: "asc" }],
      take: 3,
      select: {
        id: true,
        titleEn: true,
        slug: true,
        descriptionEn: true,
        imageUrl: true,
      },
    }),
    getPublishedSolutionLinks(),
    getTypographyPresets(),
  ]);

  const resolvedSlug = study.slug || study.id;
  const backUrl = `/solutions/${page.slug}/${study.product.slug || productSlug}`;

  return (
    <>
      <JsonLd
        data={[
          buildArticleSchema({
            headline: study.seoTitleEn?.trim() || study.titleEn,
            description:
              study.seoDescriptionEn?.trim() || study.descriptionEn || page.seoDescriptionEn,
            url: `/solutions/${page.slug}/${productSlug}/${resolvedSlug}`,
            image: study.imageUrl || study.product.detailHeroImage || page.heroImage,
            type: "Article",
          }),
          buildBreadcrumbSchema([
            { name: "Home", url: "/" },
            { name: "Our Solution", url: "/our-solution" },
            { name: page.badgeText, url: `/solutions/${page.slug}` },
            { name: study.product.nameEn, url: backUrl },
            {
              name: study.titleEn,
              url: `/solutions/${page.slug}/${productSlug}/${resolvedSlug}`,
            },
          ]),
        ]}
      />
      <BlogDetailView
        post={{
          id: study.id,
          title: study.titleEn,
          slug: resolvedSlug,
          content: buildCaseStudyContent(study),
          excerpt: study.descriptionEn || null,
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
            title: item.titleEn,
            slug: itemSlug,
            href: `/solutions/${page.slug}/${study.product.slug || productSlug}/${itemSlug}`,
            excerpt: item.descriptionEn || null,
            coverImage: item.imageUrl || null,
            solutionPage: {
              id: page.id,
              slug: page.slug,
              badgeText: page.badgeText,
            },
          };
        })}
        solutionLinks={solutionLinks}
        typographyPresets={typographyPresets}
        activeNav="solution"
        backHref={backUrl}
        backLabelEn={`Back to ${study.product.nameEn}`}
        backLabelId={`Kembali ke ${study.product.nameId || study.product.nameEn}`}
        relatedHeadingEn="More Case Studies"
        relatedHeadingId="Studi Kasus Lainnya"
        relatedAllHref={backUrl}
        relatedAllLabelEn="View Product →"
        relatedAllLabelId="Lihat Produk →"
      />
    </>
  );
}
