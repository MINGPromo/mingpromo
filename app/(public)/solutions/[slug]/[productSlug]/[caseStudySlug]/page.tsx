import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { getPublishedSolutionLinks, getSolutionBySlug } from "@/lib/solutions";
import { getRequestLocale } from "@/lib/locale-server";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { getTypographyPresets } from "@/lib/typography";
import type { FaqCategoryInput, SolutionProductCaseStudyInput } from "@/lib/solution-types";
import { CaseStudyPageShell } from "@/components/public/solutions/CaseStudyPageShell";
import { JsonLd } from "@/components/public/JsonLd";
import { buildArticleSchema, buildBreadcrumbSchema } from "@/lib/seo-schema";

interface CaseStudyRouteProps {
  params: Promise<{ slug: string; productSlug: string; caseStudySlug: string }>;
  searchParams: Promise<{ preview?: string }>;
}

export async function generateMetadata({
  params,
}: Pick<CaseStudyRouteProps, "params">): Promise<Metadata> {
  const [{ slug, productSlug, caseStudySlug }, locale] = await Promise.all([
    params,
    getRequestLocale(),
  ]);
  const page = await getSolutionBySlug(slug);
  if (!page || !page.published) return {};

  const product = page.products.find((p) => p.slug === productSlug);
  const study = product?.caseStudies?.find(
    (cs) => (cs.slug === caseStudySlug || cs.id === caseStudySlug) && cs.isActive
  );
  if (!product || !study) return {};

  const title =
    locale === "id"
      ? study.seoTitleId?.trim() ||
        `${study.titleId} | Studi Kasus ${product.nameId} | MING Media Promotion`
      : study.seoTitleEn?.trim() ||
        `${study.titleEn} | ${product.nameEn} Case Study | MING Media Promotion`;
  const description =
    locale === "id"
      ? study.seoDescriptionId?.trim() || study.descriptionId || page.seoDescriptionId
      : study.seoDescriptionEn?.trim() || study.descriptionEn || page.seoDescriptionEn;
  const image = study.imageUrl || product.detailHeroImage || page.heroImage;

  return buildPageMetadata({
    path: `/solutions/${slug}/${productSlug}/${caseStudySlug}`,
    locale,
    title,
    description,
    image,
    type: "article",
  });
}

export default async function CaseStudyRoute({ params, searchParams }: CaseStudyRouteProps) {
  const [{ slug, productSlug, caseStudySlug }, query, cookieStore] = await Promise.all([
    params,
    searchParams,
    cookies(),
  ]);

  const page = await getSolutionBySlug(slug);
  const isPreview = query.preview === "1" && cookieStore.get("ming_session")?.value === "true";
  if (!page || (!page.published && !isPreview)) notFound();

  const product = page.products.find((p) => p.slug === productSlug);
  if (!product) notFound();

  const study = product.caseStudies?.find(
    (cs) => (cs.slug === caseStudySlug || cs.id === caseStudySlug) && (cs.isActive || isPreview)
  );
  if (!study) notFound();

  const [solutionLinks, typographyPresets] = await Promise.all([
    getPublishedSolutionLinks(),
    getTypographyPresets(),
  ]);
  const faqCategories = (
    page.faqCategories && page.faqCategories.length > 0
      ? page.faqCategories
      : product.faqCategories
  ) as unknown as FaqCategoryInput[];

  return (
    <>
      <JsonLd
        data={[
          buildArticleSchema({
            headline: study.seoTitleEn?.trim() || study.titleEn,
            description:
              study.seoDescriptionEn?.trim() || study.descriptionEn || page.seoDescriptionEn,
            url: `/solutions/${page.slug}/${productSlug}/${caseStudySlug}`,
            image: study.imageUrl || product.detailHeroImage || page.heroImage,
            type: "Article",
          }),
          buildBreadcrumbSchema([
            { name: "Home", url: "/" },
            { name: "Our Solution", url: "/our-solution" },
            { name: page.badgeText, url: `/solutions/${page.slug}` },
            { name: product.nameEn, url: `/solutions/${page.slug}/${productSlug}` },
            {
              name: study.titleEn,
              url: `/solutions/${page.slug}/${productSlug}/${caseStudySlug}`,
            },
          ]),
        ]}
      />
      <CaseStudyPageShell
        caseStudy={JSON.parse(JSON.stringify(study)) as SolutionProductCaseStudyInput}
        solutionBadge={page.badgeText}
        solutionSlug={page.slug}
        productName={product.nameEn}
        productSlug={product.slug || productSlug}
        faqCategories={JSON.parse(JSON.stringify(faqCategories)) as FaqCategoryInput[]}
        solutionLinks={solutionLinks}
        typographyPresets={typographyPresets}
        preview={isPreview && (!page.published || !study.isActive)}
      />
    </>
  );
}
