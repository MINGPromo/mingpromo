"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireDashboardUser } from "@/lib/dashboard-auth";
import {
  aboutJobOpeningDefaults,
  aboutMilestoneDefaults,
  aboutPageDefaults,
  type AboutJobOpeningInput,
  type AboutMilestoneInput,
  type AboutPageConfigInput,
} from "@/lib/about-defaults";

export async function getAboutPageData(includeInactiveJobs = false): Promise<{
  config: AboutPageConfigInput;
  milestones: AboutMilestoneInput[];
  jobs: AboutJobOpeningInput[];
}> {
  const [row, milestoneRows, jobRows] = await Promise.all([
    prisma.aboutPageConfig.findUnique({ where: { id: "default" } }),
    prisma.aboutMilestone.findMany({ orderBy: { order: "asc" } }),
    prisma.aboutJobOpening.findMany({
      where: includeInactiveJobs ? {} : { isActive: true },
      orderBy: { order: "asc" },
    }),
  ]);

  const config: AboutPageConfigInput = row
    ? {
        heroTitleLine1En: row.heroTitleLine1En,
        heroTitleLine1Id: row.heroTitleLine1Id,
        heroTitleEmphasisEn: row.heroTitleEmphasisEn,
        heroTitleEmphasisId: row.heroTitleEmphasisId,
        heroSubtitleEn: row.heroSubtitleEn,
        heroSubtitleId: row.heroSubtitleId,
        heroImage: row.heroImage,
        heroPrimaryCtaLabelEn: row.heroPrimaryCtaLabelEn,
        heroPrimaryCtaLabelId: row.heroPrimaryCtaLabelId,
        heroPrimaryCtaHref: row.heroPrimaryCtaHref,
        heroSecondaryCtaLabelEn: row.heroSecondaryCtaLabelEn,
        heroSecondaryCtaLabelId: row.heroSecondaryCtaLabelId,
        heroSecondaryCtaHref: row.heroSecondaryCtaHref,
        whoEyebrowEn: row.whoEyebrowEn,
        whoEyebrowId: row.whoEyebrowId,
        whoTitleLine1En: row.whoTitleLine1En,
        whoTitleLine1Id: row.whoTitleLine1Id,
        whoTitleEmphasisEn: row.whoTitleEmphasisEn,
        whoTitleEmphasisId: row.whoTitleEmphasisId,
        whoTitleLine2En: row.whoTitleLine2En,
        whoTitleLine2Id: row.whoTitleLine2Id,
        whoBodyEn: row.whoBodyEn,
        whoBodyId: row.whoBodyId,
        whoImage: row.whoImage,
        journeyEyebrowEn: row.journeyEyebrowEn,
        journeyEyebrowId: row.journeyEyebrowId,
        journeyTitleLine1En: row.journeyTitleLine1En,
        journeyTitleLine1Id: row.journeyTitleLine1Id,
        journeyTitleEmphasisEn: row.journeyTitleEmphasisEn,
        journeyTitleEmphasisId: row.journeyTitleEmphasisId,
        journeyDescriptionEn: row.journeyDescriptionEn,
        journeyDescriptionId: row.journeyDescriptionId,
        careerEyebrowEn: row.careerEyebrowEn,
        careerEyebrowId: row.careerEyebrowId,
        careerTitleLine1En: row.careerTitleLine1En,
        careerTitleLine1Id: row.careerTitleLine1Id,
        careerTitleEmphasisEn: row.careerTitleEmphasisEn,
        careerTitleEmphasisId: row.careerTitleEmphasisId,
        careerDescriptionEn: row.careerDescriptionEn,
        careerDescriptionId: row.careerDescriptionId,
        careerImage: row.careerImage,
        careerOpeningsTitleEn: row.careerOpeningsTitleEn,
        careerOpeningsTitleId: row.careerOpeningsTitleId,
        seoTitleEn: row.seoTitleEn,
        seoTitleId: row.seoTitleId,
        seoDescriptionEn: row.seoDescriptionEn,
        seoDescriptionId: row.seoDescriptionId,
      }
    : aboutPageDefaults;

  const milestones: AboutMilestoneInput[] =
    milestoneRows.length > 0
      ? milestoneRows.map((m) => ({
          id: m.id,
          year: m.year,
          imageUrl: m.imageUrl,
          descriptionEn: m.descriptionEn,
          descriptionId: m.descriptionId,
          isLatest: m.isLatest,
        }))
      : aboutMilestoneDefaults;

  const jobs: AboutJobOpeningInput[] =
    jobRows.length > 0
      ? jobRows.map((j) => ({
          id: j.id,
          titleEn: j.titleEn,
          titleId: j.titleId,
          departmentEn: j.departmentEn,
          departmentId: j.departmentId,
          cardStyle: j.cardStyle,
          coverImage: j.coverImage,
          descriptionEn: j.descriptionEn,
          descriptionId: j.descriptionId,
          highlightsEn: j.highlightsEn,
          highlightsId: j.highlightsId,
          location: j.location,
          employmentType: j.employmentType,
          experience: j.experience,
          applyHref: j.applyHref,
          isActive: j.isActive,
        }))
      : !row
        ? aboutJobOpeningDefaults
        : [];

  return { config, milestones, jobs };
}

export async function saveAboutPageData(
  input: AboutPageConfigInput,
  milestones: AboutMilestoneInput[],
  jobs: AboutJobOpeningInput[],
) {
  await requireDashboardUser();

  const required: (keyof AboutPageConfigInput)[] = [
    "heroTitleLine1En",
    "heroTitleLine1Id",
    "heroTitleEmphasisEn",
    "heroTitleEmphasisId",
    "heroSubtitleEn",
    "heroSubtitleId",
    "heroImage",
    "whoTitleLine1En",
    "whoTitleLine1Id",
    "whoBodyEn",
    "whoBodyId",
    "whoImage",
    "journeyTitleLine1En",
    "journeyTitleLine1Id",
    "careerTitleLine1En",
    "careerTitleLine1Id",
    "seoTitleEn",
    "seoTitleId",
  ];

  for (const field of required) {
    if (!input[field]?.trim()) {
      return { success: false as const, error: `Field ${field} wajib diisi.` };
    }
  }

  try {
    const cleanConfig: AboutPageConfigInput = {
      heroTitleLine1En: input.heroTitleLine1En.trim(),
      heroTitleLine1Id: input.heroTitleLine1Id.trim(),
      heroTitleEmphasisEn: input.heroTitleEmphasisEn.trim(),
      heroTitleEmphasisId: input.heroTitleEmphasisId.trim(),
      heroSubtitleEn: input.heroSubtitleEn.trim(),
      heroSubtitleId: input.heroSubtitleId.trim(),
      heroImage: input.heroImage.trim(),
      heroPrimaryCtaLabelEn: input.heroPrimaryCtaLabelEn.trim(),
      heroPrimaryCtaLabelId: input.heroPrimaryCtaLabelId.trim(),
      heroPrimaryCtaHref: input.heroPrimaryCtaHref.trim(),
      heroSecondaryCtaLabelEn: input.heroSecondaryCtaLabelEn.trim(),
      heroSecondaryCtaLabelId: input.heroSecondaryCtaLabelId.trim(),
      heroSecondaryCtaHref: input.heroSecondaryCtaHref.trim(),
      whoEyebrowEn: input.whoEyebrowEn.trim(),
      whoEyebrowId: input.whoEyebrowId.trim(),
      whoTitleLine1En: input.whoTitleLine1En.trim(),
      whoTitleLine1Id: input.whoTitleLine1Id.trim(),
      whoTitleEmphasisEn: input.whoTitleEmphasisEn.trim(),
      whoTitleEmphasisId: input.whoTitleEmphasisId.trim(),
      whoTitleLine2En: input.whoTitleLine2En.trim(),
      whoTitleLine2Id: input.whoTitleLine2Id.trim(),
      whoBodyEn: input.whoBodyEn.trim(),
      whoBodyId: input.whoBodyId.trim(),
      whoImage: input.whoImage.trim(),
      journeyEyebrowEn: input.journeyEyebrowEn.trim(),
      journeyEyebrowId: input.journeyEyebrowId.trim(),
      journeyTitleLine1En: input.journeyTitleLine1En.trim(),
      journeyTitleLine1Id: input.journeyTitleLine1Id.trim(),
      journeyTitleEmphasisEn: input.journeyTitleEmphasisEn.trim(),
      journeyTitleEmphasisId: input.journeyTitleEmphasisId.trim(),
      journeyDescriptionEn: input.journeyDescriptionEn.trim(),
      journeyDescriptionId: input.journeyDescriptionId.trim(),
      careerEyebrowEn: input.careerEyebrowEn.trim(),
      careerEyebrowId: input.careerEyebrowId.trim(),
      careerTitleLine1En: input.careerTitleLine1En.trim(),
      careerTitleLine1Id: input.careerTitleLine1Id.trim(),
      careerTitleEmphasisEn: input.careerTitleEmphasisEn.trim(),
      careerTitleEmphasisId: input.careerTitleEmphasisId.trim(),
      careerDescriptionEn: input.careerDescriptionEn.trim(),
      careerDescriptionId: input.careerDescriptionId.trim(),
      careerImage: input.careerImage.trim(),
      careerOpeningsTitleEn: input.careerOpeningsTitleEn.trim(),
      careerOpeningsTitleId: input.careerOpeningsTitleId.trim(),
      seoTitleEn: input.seoTitleEn.trim(),
      seoTitleId: input.seoTitleId.trim(),
      seoDescriptionEn: input.seoDescriptionEn.trim(),
      seoDescriptionId: input.seoDescriptionId.trim(),
    };

    await prisma.$transaction(async (tx) => {
      await tx.aboutPageConfig.upsert({
        where: { id: "default" },
        update: cleanConfig,
        create: { id: "default", ...cleanConfig },
      });

      const retainedIds = milestones.flatMap((m) => (m.id ? [m.id] : []));
      await tx.aboutMilestone.deleteMany({
        where: retainedIds.length > 0 ? { id: { notIn: retainedIds } } : {},
      });

      for (let order = 0; order < milestones.length; order += 1) {
        const m = milestones[order];
        const data = {
          year: m.year.trim(),
          imageUrl: m.imageUrl.trim(),
          descriptionEn: m.descriptionEn.trim(),
          descriptionId: m.descriptionId.trim(),
          isLatest: Boolean(m.isLatest),
          order,
        };
        const existing = m.id
          ? await tx.aboutMilestone.findUnique({ where: { id: m.id }, select: { id: true } })
          : null;
        if (existing) {
          await tx.aboutMilestone.update({ where: { id: existing.id }, data });
        } else {
          await tx.aboutMilestone.create({ data });
        }
      }

      const retainedJobIds = jobs.flatMap((j) => (j.id ? [j.id] : []));
      await tx.aboutJobOpening.deleteMany({
        where: retainedJobIds.length > 0 ? { id: { notIn: retainedJobIds } } : {},
      });

      for (let order = 0; order < jobs.length; order += 1) {
        const j = jobs[order];
        const data = {
          titleEn: j.titleEn.trim(),
          titleId: j.titleId.trim(),
          departmentEn: j.departmentEn.trim(),
          departmentId: j.departmentId.trim(),
          cardStyle: j.cardStyle === "highlight" ? "highlight" : "image",
          coverImage: j.coverImage.trim(),
          descriptionEn: j.descriptionEn.trim(),
          descriptionId: j.descriptionId.trim(),
          highlightsEn: j.highlightsEn.trim(),
          highlightsId: j.highlightsId.trim(),
          location: j.location.trim(),
          employmentType: j.employmentType.trim(),
          experience: j.experience.trim(),
          applyHref: j.applyHref.trim() || "/contact",
          isActive: Boolean(j.isActive),
          order,
        };
        const existing = j.id
          ? await tx.aboutJobOpening.findUnique({ where: { id: j.id }, select: { id: true } })
          : null;
        if (existing) {
          await tx.aboutJobOpening.update({ where: { id: existing.id }, data });
        } else {
          await tx.aboutJobOpening.create({ data });
        }
      }
    });

    revalidatePath("/about");
    revalidatePath("/id/about");
    revalidatePath("/dashboard/about");
    return { success: true as const };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal menyimpan halaman About Us.";
    return { success: false as const, error: message };
  }
}
