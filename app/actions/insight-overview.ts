"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireDashboardUser } from "@/lib/dashboard-auth";
import {
  insightOverviewDefaults,
  type InsightOverviewInput,
} from "@/lib/insight-overview-defaults";

export async function getInsightOverview(): Promise<InsightOverviewInput> {
  const row = await prisma.insightOverview.findUnique({ where: { id: "default" } });
  if (!row) return insightOverviewDefaults;
  return JSON.parse(JSON.stringify(row)) as InsightOverviewInput;
}

export async function updateInsightOverview(input: InsightOverviewInput) {
  await requireDashboardUser();

  const data = {
    heroTitleEn: input.heroTitleEn.trim() || "INSIGHT.",
    heroTitleId: input.heroTitleId.trim() || "INSIGHT.",
    heroDescriptionEn: input.heroDescriptionEn.trim(),
    heroDescriptionId: input.heroDescriptionId.trim(),
    heroImage: input.heroImage.trim() || "/assets/media/eco-the-roadside.webp",
    sectionTitleEn: input.sectionTitleEn.trim() || "INSIGHT",
    sectionTitleId: input.sectionTitleId.trim() || "INSIGHT",
    internalLinkTextEn: input.internalLinkTextEn.trim(),
    internalLinkTextId: input.internalLinkTextId.trim(),
    filterConfigJson: input.filterConfigJson || "[]",
    ctaTitleEn: input.ctaTitleEn.trim(),
    ctaTitleId: input.ctaTitleId.trim(),
    ctaEmphasisEn: input.ctaEmphasisEn.trim(),
    ctaEmphasisId: input.ctaEmphasisId.trim(),
    ctaDescriptionEn: input.ctaDescriptionEn.trim(),
    ctaDescriptionId: input.ctaDescriptionId.trim(),
    ctaButtonLabelEn: input.ctaButtonLabelEn.trim(),
    ctaButtonLabelId: input.ctaButtonLabelId.trim(),
    ctaButtonHref: input.ctaButtonHref.trim() || "/#contact",
    seoTitleEn: input.seoTitleEn.trim(),
    seoTitleId: input.seoTitleId.trim(),
    seoDescriptionEn: input.seoDescriptionEn.trim(),
    seoDescriptionId: input.seoDescriptionId.trim(),
  };

  await prisma.insightOverview.upsert({
    where: { id: "default" },
    update: data,
    create: { id: "default", ...data },
  });

  revalidatePath("/blog");
  revalidatePath("/dashboard/insight-overview");
  return { success: true as const };
}
