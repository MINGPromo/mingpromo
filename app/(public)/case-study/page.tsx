import type { Metadata } from "next";
import { getRequestLocale } from "@/lib/locale-server";
import { localizeHref } from "@/lib/locale-path";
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
      ? "Studi Kasus Kampanye OOH / DOOH | MING Media Promotion"
      : "Case Studies | MING Media Promotion";
  const description =
    (locale === "id" ? overview.seoDescriptionId?.trim() : overview.seoDescriptionEn?.trim()) ||
    overview.seoDescriptionEn;
  return buildPageMetadata({
    path: "/case-study",
    locale,
    title,
    description,
    image: overview.heroImage,
  });
}

export default async function CaseStudyIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ solution?: string }>;
}) {
  const [{ solution }, data, locale] = await Promise.all([searchParams, getInsightIndexData(), getRequestLocale()]);

  return (
    <>
      <JsonLd
        data={[
          buildCollectionPageSchema({
            name: locale === "id" ? "Studi Kasus | MING Media Promotion" : "Case Studies | MING Media Promotion",
            description: (locale === "id" ? data.overview.seoDescriptionId?.trim() : data.overview.seoDescriptionEn?.trim()) || data.overview.seoDescriptionEn,
            url: localizeHref("/case-study", locale),
          }),
          buildBreadcrumbSchema([
            { name: locale === "id" ? "Beranda" : "Home", url: localizeHref("/", locale) },
            { name: locale === "id" ? "Wawasan" : "Insight", url: localizeHref("/insight", locale) },
            { name: locale === "id" ? "Studi Kasus" : "Case Studies", url: localizeHref("/case-study", locale) },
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
        sectionMode="case-study"
        typographyPresets={data.typographyPresets}
      />
    </>
  );
}
