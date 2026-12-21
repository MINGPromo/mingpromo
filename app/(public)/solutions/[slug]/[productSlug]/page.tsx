import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasValidDashboardSession } from "@/lib/dashboard-auth";
import { getPublishedSolutionLinks, getSolutionBySlug } from "@/lib/solutions";
import { getRequestLocale } from "@/lib/locale-server";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { getTypographyPresets } from "@/lib/typography";
import type { SolutionPageInput } from "@/lib/solution-types";
import { SolutionPageView } from "@/components/public/solutions/SolutionPageView";
import { JsonLd } from "@/components/public/JsonLd";
import { buildBreadcrumbSchema, buildFaqSchema, buildServiceSchema } from "@/lib/seo-schema";

interface SolutionProductRouteProps {
  params: Promise<{ slug: string; productSlug: string }>;
  searchParams: Promise<{ preview?: string }>;
}

export async function generateMetadata({
  params,
}: Pick<SolutionProductRouteProps, "params">): Promise<Metadata> {
  const [{ slug, productSlug }, locale] = await Promise.all([params, getRequestLocale()]);
  const page = await getSolutionBySlug(slug);
  if (!page || !page.published) return {};

  const product = page.products.find((p) => p.slug === productSlug);
  if (!product) return {};

  const title =
    locale === "id"
      ? product.seoTitleId?.trim() || `${product.nameId} | ${page.badgeText} | MING Media Promotion`
      : product.seoTitleEn?.trim() || `${product.nameEn} | ${page.badgeText} | MING Media Promotion`;
  const description =
    locale === "id"
      ? product.seoDescriptionId?.trim() || product.detailDescriptionId || page.seoDescriptionId
      : product.seoDescriptionEn?.trim() || product.detailDescriptionEn || page.seoDescriptionEn;
  const image = product.detailHeroImage || product.imageUrl || page.heroImage;

  return buildPageMetadata({
    path: `/solutions/${page.slug}/${product.slug ?? productSlug}`,
    locale,
    title,
    description,
    image,
  });
}

export default async function SolutionProductRoute({
  params,
  searchParams,
}: SolutionProductRouteProps) {
  const [{ slug, productSlug }, query] = await Promise.all([
    params,
    searchParams,
  ]);

  const [page, hasSession] = await Promise.all([
    getSolutionBySlug(slug),
    query.preview === "1" ? hasValidDashboardSession() : Promise.resolve(false),
  ]);
  const isPreview = query.preview === "1" && hasSession;

  if (!page || (!page.published && !isPreview)) notFound();

  const product = page.products.find((p) => p.slug === productSlug);
  if (!product) notFound();

  const [solutionLinks, typographyPresets] = await Promise.all([
    getPublishedSolutionLinks(),
    getTypographyPresets(),
  ]);
  const serializedPage = JSON.parse(JSON.stringify(page)) as SolutionPageInput;
  const faqItems = (product.faqCategories || []).flatMap((cat) =>
    (cat.items || []).map((item) => ({
      question: item.questionEn,
      answer: item.answerEn,
    }))
  );

  return (
    <>
      <JsonLd
        data={[
          buildServiceSchema({
            name: product.seoTitleEn?.trim() || product.nameEn,
            description:
              product.seoDescriptionEn?.trim() ||
              product.detailDescriptionEn ||
              page.seoDescriptionEn,
            url: `/solutions/${page.slug}/${productSlug}`,
            serviceType: page.badgeText,
            image: product.detailHeroImage || product.imageUrl || page.heroImage,
          }),
          buildBreadcrumbSchema([
            { name: "Home", url: "/" },
            { name: "Our Solution", url: "/our-solution" },
            { name: page.badgeText, url: `/solutions/${page.slug}` },
            { name: product.nameEn, url: `/solutions/${page.slug}/${productSlug}` },
          ]),
          buildFaqSchema(faqItems),
        ]}
      />
      <SolutionPageView
        page={serializedPage}
        solutionLinks={solutionLinks}
        typographyPresets={typographyPresets}
        initialProductSlug={productSlug}
        preview={isPreview && !page.published}
      />
    </>
  );
}
