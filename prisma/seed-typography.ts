import { PrismaClient } from "@prisma/client";
import { defaultTypographyPresets } from "../lib/typography-defaults";

const prisma = new PrismaClient();

async function main() {
  for (const preset of defaultTypographyPresets) {
    await prisma.typographyPreset.upsert({
      where: { code: preset.code },
      update: {},
      create: preset,
    });
  }

  const presets = await prisma.typographyPreset.findMany();
  const byCode = new Map(presets.map((p) => [p.code, p.id]));

  const id3xl = byCode.get("3xl") ?? presets[0]?.id ?? null;
  const id2xl = byCode.get("2xl") ?? id3xl;
  const idXl = byCode.get("xl") ?? id2xl;
  const idLg = byCode.get("lg") ?? idXl;
  const idMd = byCode.get("md") ?? idLg;
  const idXs = byCode.get("xs") ?? idMd;

  // 1. LandingHero
  const hero = await prisma.landingHero.findUnique({ where: { id: "default" } });
  if (hero) {
    await prisma.landingHero.update({
      where: { id: "default" },
      data: {
        headlineFontId: hero.headlineFontId || id3xl,
        leadFontId: hero.leadFontId || idLg,
      },
    });
  }

  // 2. LandingSectionHeader
  const headers = await prisma.landingSectionHeader.findMany();
  for (const h of headers) {
    await prisma.landingSectionHeader.update({
      where: { id: h.id },
      data: {
        eyebrowFontId: h.eyebrowFontId || idXs,
        titleFontId: h.titleFontId || id2xl,
        subtitleFontId: h.subtitleFontId || idXl,
        descFontId: h.descFontId || idLg,
      },
    });
  }

  // 3. SolutionOverview
  const overview = await prisma.solutionOverview.findUnique({ where: { id: "default" } });
  if (overview) {
    await prisma.solutionOverview.update({
      where: { id: "default" },
      data: {
        heroTitleFontId: overview.heroTitleFontId || id3xl,
        heroDescFontId: overview.heroDescFontId || idLg,
        introTitleFontId: overview.introTitleFontId || id2xl,
        ctaTitleFontId: overview.ctaTitleFontId || id2xl,
        ctaDescFontId: overview.ctaDescFontId || idLg,
      },
    });
  }

  // 4. SolutionPage
  const pages = await prisma.solutionPage.findMany();
  for (const page of pages) {
    await prisma.solutionPage.update({
      where: { id: page.id },
      data: {
        heroTitleFontId: page.heroTitleFontId || id3xl,
        heroDescFontId: page.heroDescFontId || idLg,
        introTitleFontId: page.introTitleFontId || id2xl,
        introBodyFontId: page.introBodyFontId || idMd,
        ctaTitleFontId: page.ctaTitleFontId || id2xl,
        ctaDescFontId: page.ctaDescFontId || idLg,
      },
    });
  }

  // 5. SolutionProduct
  const products = await prisma.solutionProduct.findMany();
  for (const product of products) {
    await prisma.solutionProduct.update({
      where: { id: product.id },
      data: {
        detailTitleFontId: product.detailTitleFontId || id2xl,
        detailDescFontId: product.detailDescFontId || idLg,
        detailBodyFontId: product.detailBodyFontId || idMd,
      },
    });
  }

  console.log(
    `Backfilled typography presets: hero=${hero ? 1 : 0}, headers=${headers.length}, overview=${overview ? 1 : 0}, pages=${pages.length}, products=${products.length}`
  );
}

main()
  .catch((err) => {
    console.error("Backfill typography failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
