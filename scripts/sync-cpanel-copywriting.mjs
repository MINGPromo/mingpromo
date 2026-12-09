import { readFileSync } from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function stripUnknown(row, allowedKeys) {
  const out = {};
  for (const key of allowedKeys) {
    if (row[key] !== undefined) out[key] = row[key];
  }
  return out;
}

async function replaceTable(modelName, rows, transform = (r) => r) {
  await prisma[modelName].deleteMany();
  if (!rows || rows.length === 0) {
    console.log(`Synced ${modelName}: 0 rows`);
    return;
  }
  const data = rows.map(transform);
  await prisma[modelName].createMany({ data, skipDuplicates: true });
  console.log(`Synced ${modelName}: ${data.length} rows`);
}

async function main() {
  const inPath = path.resolve(process.cwd(), "prisma/cpanel-export.json");
  const dump = JSON.parse(readFileSync(inPath, "utf8"));

  // Snapshot filter baru (group location/media & filterKeys) agar tidak hilang jika cPanel DB versi lama
  const existingFilters = await prisma.solutionFilter.findMany();
  const hasNewMediaFilters = existingFilters.some((f) => f.group === "media");
  const existingProducts = await prisma.solutionProduct.findMany({
    select: { id: true, slug: true, filterKeys: true },
  });
  const preservedFilterKeysById = new Map(existingProducts.map((p) => [p.id, p.filterKeys]));
  const preservedFilterKeysBySlug = new Map(
    existingProducts.filter((p) => p.slug).map((p) => [p.slug, p.filterKeys]),
  );

  // 1. Hapus child tables dulu sebelum replace parent tables
  await prisma.faqItem.deleteMany();
  await prisma.faqCategory.deleteMany();
  await prisma.solutionProductInsight.deleteMany();
  await prisma.solutionProductCaseStudy.deleteMany();
  await prisma.solutionProductLocation.deleteMany();
  await prisma.solutionProductFeature.deleteMany();
  await prisma.solutionProductGallery.deleteMany();
  await prisma.solutionProduct.deleteMany();
  if (!hasNewMediaFilters) {
    await prisma.solutionFilter.deleteMany();
  }
  await prisma.solutionBenefit.deleteMany();
  await prisma.connectionLayer.deleteMany();
  await prisma.landingQuizOption.deleteMany();

  // 2. Homepage & Shared Sections
  await replaceTable("service", dump.Service);
  await replaceTable("testimonial", dump.Testimonial);
  await replaceTable("client", dump.Client);
  await replaceTable("landingHero", dump.LandingHero);
  await replaceTable("siteMetric", dump.SiteMetric);
  await replaceTable("marqueeTicker", dump.MarqueeTicker);
  await replaceTable("solutionOverview", dump.SolutionOverview);
  await replaceTable("landingMilestone", dump.LandingMilestone);
  await replaceTable("landingQuizQuestion", dump.LandingQuizQuestion);
  await replaceTable("landingQuizOption", dump.LandingQuizOption);
  await replaceTable("landingContactCta", dump.LandingContactCta);
  await replaceTable("landingSectionHeader", dump.LandingSectionHeader);

  // 3. Our Solutions & Solution Pages (the-inside, dll.)
  // Update/upsert SolutionPage tanpa menghapus Post/Insight yang terhubung
  for (const page of dump.SolutionPage ?? []) {
    const existing = await prisma.solutionPage.findUnique({ where: { id: page.id } });
    if (existing) {
      const { id, createdAt, updatedAt, ...rest } = page;
      await prisma.solutionPage.update({ where: { id }, data: rest });
    } else {
      await prisma.solutionPage.create({ data: page });
    }
  }
  console.log(`Synced solutionPage: ${(dump.SolutionPage ?? []).length} rows`);

  await replaceTable("connectionLayer", dump.ConnectionLayer);
  await replaceTable("solutionBenefit", dump.SolutionBenefit);

  // Filters: jika cPanel DB sudah punya kolom group, pakai cPanel; jika belum dan DB sekarang sudah punya filter media baru, pertahankan filter sekarang
  const cpanelFilters = dump.SolutionFilter ?? [];
  const cpanelHasGroup = cpanelFilters.some((f) => f.group !== undefined);
  if (cpanelHasGroup || !hasNewMediaFilters) {
    await prisma.solutionFilter.deleteMany();
    if (cpanelFilters.length > 0) {
      await prisma.solutionFilter.createMany({
        data: cpanelFilters.map((f) => ({ ...f, group: f.group || "location" })),
        skipDuplicates: true,
      });
    }
    console.log(`Synced solutionFilter: ${cpanelFilters.length} rows`);
  } else {
    console.log(`Preserved existing solutionFilter (${existingFilters.length} rows with location/media groups)`);
  }

  // Products + child tables
  await replaceTable("solutionProduct", dump.SolutionProduct, (prod) => {
    const preserved =
      preservedFilterKeysById.get(prod.id) ??
      (prod.slug ? preservedFilterKeysBySlug.get(prod.slug) : undefined);
    return {
      ...prod,
      filterKeys: hasNewMediaFilters && preserved ? preserved : prod.filterKeys,
    };
  });
  await replaceTable("solutionProductGallery", dump.SolutionProductGallery);
  await replaceTable("solutionProductFeature", dump.SolutionProductFeature);
  await replaceTable("solutionProductLocation", dump.SolutionProductLocation);
  await replaceTable("solutionProductCaseStudy", dump.SolutionProductCaseStudy);

  // 4. FAQ (Global + Solution + Product)
  await replaceTable("faqCategory", dump.FaqCategory, (cat) =>
    stripUnknown(cat, [
      "id",
      "scope",
      "solutionPageId",
      "productId",
      "key",
      "labelEn",
      "labelId",
      "order",
    ]),
  );
  await replaceTable("faqItem", dump.FaqItem, (item) =>
    stripUnknown(item, [
      "id",
      "categoryId",
      "questionEn",
      "questionId",
      "answerEn",
      "answerId",
      "order",
    ]),
  );

  console.log("\nCopywriting sync from cPanel completed!");
}

main()
  .catch((err) => {
    console.error("Sync failed:", err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
