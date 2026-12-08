import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { getPublishedSolutionLinks } from "@/lib/solutions";
import { getTypographyPresets } from "@/lib/typography";
import { getContactPageConfig } from "@/app/actions/contact";
import { ContactUsView } from "@/components/public/ContactUsView";
import { JsonLd } from "@/components/public/JsonLd";
import { buildBreadcrumbSchema, buildContactPageSchema } from "@/lib/seo-schema";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getContactPageConfig();
  return {
    title: config.seoTitleEn,
    description: config.seoDescriptionEn,
    openGraph: {
      title: config.seoTitleEn,
      description: config.seoDescriptionEn,
    },
  };
}

export default async function ContactPage() {
  const [config, solutions, solutionLinks, typographyPresets] = await Promise.all([
    getContactPageConfig(),
    prisma.solutionPage.findMany({
      where: { published: true },
      orderBy: [{ order: "asc" }, { badgeText: "asc" }],
      select: { id: true, slug: true, badgeText: true },
    }),
    getPublishedSolutionLinks(),
    getTypographyPresets(),
  ]);

  return (
    <>
      <JsonLd
        data={[
          buildContactPageSchema({
            name: config.seoTitleEn,
            description: config.seoDescriptionEn,
            url: "/contact",
          }),
          buildBreadcrumbSchema([
            { name: "Home", url: "/" },
            { name: "Contact Us", url: "/contact" },
          ]),
        ]}
      />
      <ContactUsView config={config} solutions={solutions} solutionLinks={solutionLinks} typographyPresets={typographyPresets} />
    </>
  );
}
