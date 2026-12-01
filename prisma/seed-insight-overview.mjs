import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const DEFAULT_FILTER_CONFIG = [
  { slug: "the-brain", subtitleEn: "MEASUREMENT & INTELLIGENCE", subtitleId: "PENGUKURAN & INTELIJEN" },
  { slug: "the-inside", subtitleEn: "PREMIUM MALL LED & INDOOR BRANDING", subtitleId: "LED MAL PREMIUM & BRANDING INDOOR" },
  { slug: "the-roadside", subtitleEn: "ROADSIDE DOOH, BILLBOARD, JPO & HOP", subtitleId: "DOOH TEPI JALAN, BILLBOARD, JPO & HOP" },
  { slug: "the-movement", subtitleEn: "MOBILE LED, ADSMAN", subtitleId: "MOBILE LED, ADSMAN" },
  { slug: "the-experience", subtitleEn: "MOBILE SHOWCASE, MOBILE STAGE, TRANSFORMER, BRAND ACTIVATION", subtitleId: "MOBILE SHOWCASE, MOBILE STAGE, TRANSFORMER, AKTIVASI BRAND" },
];

async function main() {
  await prisma.insightOverview.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      heroTitleEn: "INSIGHT.",
      heroTitleId: "INSIGHT.",
      heroDescriptionEn:
        "Explore outdoor advertising strategies, media innovations, and campaign insights across Indonesia's urban landscape.",
      heroDescriptionId:
        "Jelajahi strategi iklan luar ruang, inovasi media, dan wawasan kampanye di lanskap perkotaan Indonesia.",
      heroImage: "/assets/media/eco-the-roadside.webp",
      sectionTitleEn: "INSIGHT",
      sectionTitleId: "INSIGHT",
      internalLinkTextEn: "OOH . ADVERTISING . MOBILE LED . (INTERNAL LINK TO RELEVANT CATEGORY)",
      internalLinkTextId: "OOH . ADVERTISING . MOBILE LED . (TAUTAN INTERNAL KE KATEGORI TERKAIT)",
      filterConfigJson: JSON.stringify(DEFAULT_FILTER_CONFIG),
      ctaTitleEn: "Your city,",
      ctaTitleId: "Kota Anda,",
      ctaEmphasisEn: "our stage.",
      ctaEmphasisId: "panggung kami.",
      ctaDescriptionEn:
        "Tell us about your brand and campaign goals - our team will put together the best mix of OOH, DOOH, and mobile ads to reach them.",
      ctaDescriptionId:
        "Beri tahu kami tentang brand dan tujuan kampanye Anda - tim kami akan menyusun kombinasi terbaik OOH, DOOH, dan iklan mobile untuk mencapainya.",
      ctaButtonLabelEn: "Request a Proposal >",
      ctaButtonLabelId: "Minta Proposal >",
      ctaButtonHref: "/#contact",
      seoTitleEn: "Insight & Articles | MING Media Promotion",
      seoTitleId: "Insight & Artikel | MING Media Promotion",
      seoDescriptionEn:
        "Explore OOH, DOOH, Mobile LED, and experiential marketing insights from MING Media Promotion.",
      seoDescriptionId:
        "Jelajahi wawasan OOH, DOOH, Mobile LED, dan pemasaran eksperiensial dari MING Media Promotion.",
    },
  });

  const solutions = await prisma.solutionPage.findMany({
    select: { id: true, slug: true },
  });
  const bySlug = new Map(solutions.map((s) => [s.slug, s.id]));

  const posts = await prisma.post.findMany({
    where: { solutionPageId: null },
    select: { id: true, title: true, slug: true },
  });

  for (const post of posts) {
    const text = `${post.title} ${post.slug}`.toLowerCase();
    let targetSlug = "the-movement";
    if (text.includes("mall") || text.includes("indoor") || text.includes("atrium") || text.includes("inside")) {
      targetSlug = "the-inside";
    } else if (text.includes("billboard") || text.includes("roadside") || text.includes("jpo") || text.includes("dooh")) {
      targetSlug = "the-roadside";
    } else if (text.includes("activation") || text.includes("event") || text.includes("experience") || text.includes("pop-up")) {
      targetSlug = "the-experience";
    } else if (text.includes("brain") || text.includes("data") || text.includes("ai") || text.includes("measurement") || text.includes("analytics")) {
      targetSlug = "the-brain";
    }

    const solutionPageId = bySlug.get(targetSlug) ?? null;
    if (solutionPageId) {
      await prisma.post.update({
        where: { id: post.id },
        data: { solutionPageId },
      });
    }
  }

  console.log("InsightOverview seeded and existing posts mapped to SolutionPages.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
