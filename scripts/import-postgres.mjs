import { readFileSync } from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const MODEL_ORDER = [
  "user",
  "service",
  "testimonial",
  "client",
  "setting",
  "landingHero",
  "siteMetric",
  "marqueeTicker",
  "solutionOverview",
  "insightOverview",
  "landingMilestone",
  "landingQuizQuestion",
  "landingContactCta",
  "contactPageConfig",
  "contactInquiry",
  "landingSectionHeader",
  "typographyPreset",
  "mockupPreset",
  "ourClientPageConfig",
  "solutionPage",
  "post",
  "landingQuizOption",
  "connectionLayer",
  "solutionBenefit",
  "solutionFilter",
  "solutionProduct",
  "solutionProductGallery",
  "solutionProductFeature",
  "solutionProductLocation",
  "solutionProductCaseStudy",
  "solutionProductInsight",
  "faqCategory",
  "faqItem",
];

async function main() {
  const inPath = path.resolve(process.cwd(), "prisma/sqlite-export.json");
  const dump = JSON.parse(readFileSync(inPath, "utf8"));

  let totalRows = 0;
  for (const model of MODEL_ORDER) {
    const rows = dump[model] ?? [];
    if (rows.length === 0) continue;

    await prisma[model].createMany({
      data: rows,
      skipDuplicates: true,
    });
    totalRows += rows.length;
    console.log(`Imported ${model}: ${rows.length} rows`);
  }

  console.log(`\nDone! Imported ${totalRows} total rows into PostgreSQL.`);
}

main()
  .catch((err) => {
    console.error("Import failed:", err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
