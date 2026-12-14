import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { getPublishedSolutionLinks } from "@/lib/solutions";
import { getRequestLocale } from "@/lib/locale-server";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { getTypographyPresets } from "@/lib/typography";
import { insightOverviewDefaults } from "@/lib/insight-overview-defaults";
import { InsightOverviewView } from "@/components/public/InsightOverviewView";
import { JsonLd } from "@/components/public/JsonLd";
import { buildBreadcrumbSchema, buildCollectionPageSchema } from "@/lib/seo-schema";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, overview] = await Promise.all([
    getRequestLocale(),
    prisma.insightOverview.findUnique({ where: { id: "default" } }),
  ]);
  const data = overview ?? insightOverviewDefaults;
  const title = (locale === "id" ? data.seoTitleId?.trim() : data.seoTitleEn?.trim()) || data.seoTitleEn;
  const description =
    (locale === "id" ? data.seoDescriptionId?.trim() : data.seoDescriptionEn?.trim()) ||
    data.seoDescriptionEn;
  return buildPageMetadata({
    path: "/blog",
    locale,
    title,
    description,
    image: data.heroImage,
  });
}

export default async function BlogIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ solution?: string }>;
}) {
  const [{ solution }, overview, posts, solutions, solutionLinks, typographyPresets] = await Promise.all([
    searchParams,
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
    prisma.solutionPage.findMany({
      where: { published: true },
      orderBy: [{ order: "asc" }, { badgeText: "asc" }],
      select: { id: true, slug: true, badgeText: true },
    }),
    getPublishedSolutionLinks(),
    getTypographyPresets(),
  ]);

  const serializedOverview = overview
    ? JSON.parse(JSON.stringify(overview))
    : insightOverviewDefaults;

  return (
    <>
      <JsonLd
        data={[
          buildCollectionPageSchema({
            name: serializedOverview.seoTitleEn,
            description: serializedOverview.seoDescriptionEn,
            url: "/blog",
          }),
          buildBreadcrumbSchema([
            { name: "Home", url: "/" },
            { name: "Insights", url: "/blog" },
          ]),
        ]}
      />
      <InsightOverviewView
        overview={serializedOverview}
        posts={posts}
        solutions={solutions}
        solutionLinks={solutionLinks}
        initialSolutionSlug={solution || null}
        typographyPresets={typographyPresets}
      />
    </>
  );
}
