import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasValidDashboardSession } from "@/lib/dashboard-auth";
import { getPublishedSolutionLinks, getSolutionBySlug } from "@/lib/solutions";
import { getRequestLocale } from "@/lib/locale-server";
import { localizeHref } from "@/lib/locale-path";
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

  const [solutionLinks, typographyPresets, locale] = await Promise.all([
    getPublishedSolutionLinks(),
    getTypographyPresets(),
    getRequestLocale(),
  ]);
  const fullSerializedPage = JSON.parse(JSON.stringify(page)) as SolutionPageInput;
  const serializedPage: SolutionPageInput = {
    ...fullSerializedPage,
    products: fullSerializedPage.products.filter((p) => p.slug === productSlug),
  };
  const faqItems = (product.faqCategories || []).flatMap((cat) =>
    (cat.items || []).map((item) => ({
      question: locale === "id" ? item.questionId || item.questionEn : item.questionEn,
      answer: locale === "id" ? item.answerId || item.answerEn : item.answerEn,
    }))
  );
  const serviceName =
    locale === "id"
      ? product.seoTitleId?.trim() || product.nameId || product.nameEn
      : product.seoTitleEn?.trim() || product.nameEn;
  const serviceDescription =
    locale === "id"
      ? product.seoDescriptionId?.trim() ||
        product.detailDescriptionId ||
        page.seoDescriptionId ||
        page.seoDescriptionEn
      : product.seoDescriptionEn?.trim() ||
        product.detailDescriptionEn ||
        page.seoDescriptionEn;
  const productUrl = localizeHref(`/solutions/${page.slug}/${productSlug}`, locale);

  return (
    <>
      <JsonLd
        data={[
          buildServiceSchema({
            name: serviceName,
            description: serviceDescription,
            url: productUrl,
            serviceType: page.badgeText,
            image: product.detailHeroImage || product.imageUrl || page.heroImage,
          }),
          buildBreadcrumbSchema([
            { name: locale === "id" ? "Beranda" : "Home", url: localizeHref("/", locale) },
            { name: locale === "id" ? "Solusi Kami" : "Our Solution", url: localizeHref("/our-solution", locale) },
            { name: page.badgeText, url: localizeHref(`/solutions/${page.slug}`, locale) },
            { name: locale === "id" ? product.nameId || product.nameEn : product.nameEn, url: productUrl },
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
