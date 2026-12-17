import { prisma } from "@/lib/db";
import { insightOverviewDefaults, type InsightOverviewInput } from "@/lib/insight-overview-defaults";
import { getPublishedSolutionLinks } from "@/lib/solutions";
import { getTypographyPresets } from "@/lib/typography";

export interface InsightPostCard {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImage: string | null;
  solutionPageId: string | null;
  solutionPage?: {
    id: string;
    slug: string;
    badgeText: string;
  } | null;
}

export interface InsightCaseStudyCard {
  id: string;
  slug: string;
  titleEn: string;
  titleId: string;
  descriptionEn: string;
  descriptionId: string;
  coverImage: string;
  clientName: string;
  productSlug: string;
  solutionSlug: string;
  solutionBadge: string;
}

export interface InsightSolutionPill {
  id: string;
  slug: string;
  badgeText: string;
}

export async function getInsightIndexData() {
  const [overview, posts, rawCaseStudies, solutions, solutionLinks, typographyPresets] =
    await Promise.all([
      prisma.insightOverview.findUnique({ where: { id: "default" } }),
      prisma.post.findMany({
        where: { published: true },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          coverImage: true,
          solutionPageId: true,
          solutionPage: {
            select: { id: true, slug: true, badgeText: true },
          },
        },
      }),
      prisma.solutionProductCaseStudy.findMany({
        where: {
          isActive: true,
          product: {
            isActive: true,
            solutionPage: { published: true },
          },
        },
        orderBy: [{ createdAt: "desc" }, { order: "asc" }],
        select: {
          id: true,
          slug: true,
          titleEn: true,
          titleId: true,
          descriptionEn: true,
          descriptionId: true,
          imageUrl: true,
          clientName: true,
          product: {
            select: {
              slug: true,
              solutionPage: {
                select: { slug: true, badgeText: true },
              },
            },
          },
        },
      }),
      prisma.solutionPage.findMany({
        where: { published: true },
        orderBy: [{ order: "asc" }, { badgeText: "asc" }],
        select: { id: true, slug: true, badgeText: true },
      }),
      getPublishedSolutionLinks(),
      getTypographyPresets(),
    ]);

  const serializedOverview: InsightOverviewInput = overview
    ? JSON.parse(JSON.stringify(overview))
    : insightOverviewDefaults;

  const caseStudies: InsightCaseStudyCard[] = rawCaseStudies.map((cs) => ({
    id: cs.id,
    slug: cs.slug || cs.id,
    titleEn: cs.titleEn,
    titleId: cs.titleId,
    descriptionEn: cs.descriptionEn,
    descriptionId: cs.descriptionId,
    coverImage: cs.imageUrl,
    clientName: cs.clientName,
    productSlug: cs.product?.slug || "",
    solutionSlug: cs.product?.solutionPage?.slug || "",
    solutionBadge: cs.product?.solutionPage?.badgeText || "",
  }));

  return {
    overview: serializedOverview,
    posts,
    caseStudies,
    solutions,
    solutionLinks,
    typographyPresets,
  };
}

export function buildCaseStudyContentHtml(study: {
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
