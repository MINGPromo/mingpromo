import type { Metadata } from "next";
import { getRequestLocale } from "@/lib/locale-server";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { getInsightIndexData } from "@/lib/insight-data";
import { InsightOverviewView } from "@/components/public/InsightOverviewView";
import { JsonLd } from "@/components/public/JsonLd";
import { buildBreadcrumbSchema, buildCollectionPageSchema } from "@/lib/seo-schema";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, { overview }] = await Promise.all([getRequestLocale(), getInsightIndexData()]);
  const title =
    locale === "id"
      ? "Berita & Artikel OOH / DOOH | MING Media Promotion"
      : "News & OOH / DOOH Articles | MING Media Promotion";
  const description =
    (locale === "id" ? overview.seoDescriptionId?.trim() : overview.seoDescriptionEn?.trim()) ||
    overview.seoDescriptionEn;
  return buildPageMetadata({
    path: "/blog",
    locale,
    title,
    description,
    image: overview.heroImage,
  });
}

export default async function BlogIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ solution?: string }>;
}) {
  const [{ solution }, data] = await Promise.all([searchParams, getInsightIndexData()]);

  return (
    <>
      <JsonLd
        data={[
          buildCollectionPageSchema({
            name: "News | MING Media Promotion",
            description: data.overview.seoDescriptionEn,
            url: "/blog",
          }),
          buildBreadcrumbSchema([
            { name: "Home", url: "/" },
            { name: "Insight", url: "/insight" },
            { name: "News", url: "/blog" },
          ]),
        ]}
      />
      <InsightOverviewView
        overview={data.overview}
        posts={data.posts}
        caseStudies={data.caseStudies}
        solutions={data.solutions}
        solutionLinks={data.solutionLinks}
        initialSolutionSlug={solution || null}
        sectionMode="news"
        typographyPresets={data.typographyPresets}
      />
    </>
  );
}
