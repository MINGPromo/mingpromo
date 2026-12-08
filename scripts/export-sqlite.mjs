import { writeFileSync } from "node:fs";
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
  const dump = {};
  let totalRows = 0;

  for (const model of MODEL_ORDER) {
    const rows = await prisma[model].findMany();
    dump[model] = rows;
    totalRows += rows.length;
    console.log(`Exported ${model}: ${rows.length} rows`);
  }

  const outPath = path.resolve(process.cwd(), "prisma/sqlite-export.json");
  writeFileSync(outPath, JSON.stringify(dump, null, 2), "utf8");
  console.log(`\nSaved ${totalRows} total rows to ${outPath}`);
}

main()
  .catch((err) => {
    console.error("Export failed:", err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
