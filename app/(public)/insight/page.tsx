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
  const title = (locale === "id" ? overview.seoTitleId?.trim() : overview.seoTitleEn?.trim()) || overview.seoTitleEn;
  const description =
    (locale === "id" ? overview.seoDescriptionId?.trim() : overview.seoDescriptionEn?.trim()) ||
    overview.seoDescriptionEn;
  return buildPageMetadata({
    path: "/insight",
    locale,
    title,
    description,
    image: overview.heroImage,
  });
}

export default async function InsightPage() {
  const [data, locale] = await Promise.all([getInsightIndexData(), getRequestLocale()]);

  return (
    <>
      <JsonLd
        data={[
          buildCollectionPageSchema({
            name: (locale === "id" ? data.overview.seoTitleId?.trim() : data.overview.seoTitleEn?.trim()) || data.overview.seoTitleEn,
            description: (locale === "id" ? data.overview.seoDescriptionId?.trim() : data.overview.seoDescriptionEn?.trim()) || data.overview.seoDescriptionEn,
            url: localizeHref("/insight", locale),
          }),
          buildBreadcrumbSchema([
            { name: locale === "id" ? "Beranda" : "Home", url: localizeHref("/", locale) },
            { name: locale === "id" ? "Wawasan" : "Insight", url: localizeHref("/insight", locale) },
          ]),
        ]}
      />
      <InsightOverviewView
        overview={data.overview}
        posts={data.posts}
        caseStudies={data.caseStudies}
        solutions={data.solutions}
        solutionLinks={data.solutionLinks}
        sectionMode="overview"
        typographyPresets={data.typographyPresets}
      />
    </>
  );
}
