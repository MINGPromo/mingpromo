import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasValidDashboardSession } from "@/lib/dashboard-auth";
import { prisma } from "@/lib/db";
import { getPublishedSolutionLinks, getSolutionBySlug } from "@/lib/solutions";
import { getRequestLocale } from "@/lib/locale-server";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { getTypographyPresets } from "@/lib/typography";
import { getTheBrainPillars } from "@/lib/the-brain-server";
import type { SolutionPageInput } from "@/lib/solution-types";
import { SolutionPageView } from "@/components/public/solutions/SolutionPageView";
import { JsonLd } from "@/components/public/JsonLd";
import { buildBreadcrumbSchema, buildFaqSchema, buildServiceSchema } from "@/lib/seo-schema";

interface SolutionRouteProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}

export async function generateMetadata({ params }: Pick<SolutionRouteProps, "params">): Promise<Metadata> {
  const [{ slug }, locale] = await Promise.all([params, getRequestLocale()]);
  const page = await prisma.solutionPage.findUnique({ where: { slug } });
  if (!page || !page.published) return {};

  const title = (locale === "id" ? page.seoTitleId?.trim() : page.seoTitleEn?.trim()) || page.seoTitleEn;
  const description =
    (locale === "id" ? page.seoDescriptionId?.trim() : page.seoDescriptionEn?.trim()) ||
    page.seoDescriptionEn;

  return buildPageMetadata({
    path: `/solutions/${page.slug}`,
    locale,
    title,
    description,
    image: page.heroImage,
  });
}

export default async function SolutionRoute({ params, searchParams }: SolutionRouteProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const [page, hasSession] = await Promise.all([
    getSolutionBySlug(slug),
    query.preview === "1" ? hasValidDashboardSession() : Promise.resolve(false),
  ]);
  const isPreview = query.preview === "1" && hasSession;

  if (!page || (!page.published && !isPreview)) notFound();

  const [solutionLinks, typographyPresets, brainPillars] = await Promise.all([
    getPublishedSolutionLinks(),
    getTypographyPresets(),
    slug === "the-brain" ? getTheBrainPillars() : Promise.resolve(undefined),
  ]);
  const serializedPage = JSON.parse(JSON.stringify(page)) as SolutionPageInput;
  const faqItems = (serializedPage.faqCategories || []).flatMap((cat) =>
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
            name: serializedPage.seoTitleEn || serializedPage.badgeText,
            description: serializedPage.seoDescriptionEn || serializedPage.heroDescriptionEn,
            url: `/solutions/${serializedPage.slug}`,
            serviceType: serializedPage.badgeText,
            image: serializedPage.heroImage,
          }),
          buildBreadcrumbSchema([
            { name: "Home", url: "/" },
            { name: "Our Solution", url: "/our-solution" },
            { name: serializedPage.badgeText, url: `/solutions/${serializedPage.slug}` },
          ]),
          buildFaqSchema(faqItems),
        ]}
      />
      <SolutionPageView page={serializedPage} solutionLinks={solutionLinks} typographyPresets={typographyPresets} brainPillars={brainPillars} preview={isPreview && !page.published} />
    </>
  );
}
