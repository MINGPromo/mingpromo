"use server";

import { prisma } from "@/lib/db";
import { requireDashboardUser } from "@/lib/dashboard-auth";
import { revalidatePath } from "next/cache";
import type { SolutionProductCaseStudyInput } from "@/lib/solution-types";

function normalizeSlug(value: string) {
  return (
    value
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, "-")
      .replace(/^-+|-+$/g, "") || `case-study-${Date.now()}`
  );
}

export async function getCaseStudyContextOptions() {
  await requireDashboardUser();
  const [solutions, products, authors] = await Promise.all([
    prisma.solutionPage.findMany({
      select: { id: true, slug: true, badgeText: true },
      orderBy: { order: "asc" },
    }),
    prisma.solutionProduct.findMany({
      select: { id: true, nameEn: true, nameId: true, slug: true, solutionPageId: true },
      orderBy: { order: "asc" },
    }),
    prisma.user.findMany({
      select: { id: true, name: true, email: true },
    }),
  ]);
  return { solutions, products, authors };
}

export async function getCaseStudies(filter?: { productId?: string; solutionPageId?: string }) {
  const where: Record<string, unknown> = {};
  if (filter?.productId) {
    where.productId = filter.productId;
  } else if (filter?.solutionPageId) {
    where.product = { solutionPageId: filter.solutionPageId };
  }

  return prisma.solutionProductCaseStudy.findMany({
    where,
    include: {
      author: {
        select: { id: true, name: true, email: true },
      },
      product: {
        select: {
          id: true,
          nameEn: true,
          nameId: true,
          slug: true,
          solutionPageId: true,
          solutionPage: {
            select: { id: true, slug: true, badgeText: true },
          },
        },
      },
    },
    orderBy: [{ createdAt: "desc" }, { order: "asc" }],
  });
}

function mapCaseStudyData(input: SolutionProductCaseStudyInput) {
  const slug = input.slug ? normalizeSlug(input.slug) : normalizeSlug(input.titleEn || input.clientName);
  return {
    slug,
    clientName: input.clientName.trim(),
    titleEn: input.titleEn.trim(),
    titleId: input.titleId.trim(),
    descriptionEn: input.descriptionEn.trim(),
    descriptionId: input.descriptionId.trim(),
    imageUrl: input.imageUrl.trim(),
    href: input.href.trim() || "/#contact",
    location: (input.location ?? "Jakarta").trim(),
    period: (input.period ?? "4 Weeks").trim(),
    heroTitleEn: input.heroTitleEn?.trim() || null,
    heroTitleId: input.heroTitleId?.trim() || null,
    heroEmphasisEn: input.heroEmphasisEn?.trim() || null,
    heroEmphasisId: input.heroEmphasisId?.trim() || null,
    heroPrimaryCtaLabelEn: input.heroPrimaryCtaLabelEn?.trim() || null,
    heroPrimaryCtaLabelId: input.heroPrimaryCtaLabelId?.trim() || null,
    heroPrimaryCtaHref: input.heroPrimaryCtaHref?.trim() || null,
    heroSecondaryCtaLabelEn: input.heroSecondaryCtaLabelEn?.trim() || null,
    heroSecondaryCtaLabelId: input.heroSecondaryCtaLabelId?.trim() || null,
    heroSecondaryCtaHref: input.heroSecondaryCtaHref?.trim() || null,
    storyTitleEn: input.storyTitleEn?.trim() || null,
    storyTitleId: input.storyTitleId?.trim() || null,
    storyLeadEn: input.storyLeadEn?.trim() || null,
    storyLeadId: input.storyLeadId?.trim() || null,
    challengeTitleEn: input.challengeTitleEn?.trim() || null,
    challengeTitleId: input.challengeTitleId?.trim() || null,
    challengeBodyEn: input.challengeBodyEn?.trim() || null,
    challengeBodyId: input.challengeBodyId?.trim() || null,
    solutionTitleEn: input.solutionTitleEn?.trim() || null,
    solutionTitleId: input.solutionTitleId?.trim() || null,
    solutionBodyEn: input.solutionBodyEn?.trim() || null,
    solutionBodyId: input.solutionBodyId?.trim() || null,
    executionTitleEn: input.executionTitleEn?.trim() || null,
    executionTitleId: input.executionTitleId?.trim() || null,
    executionDescEn: input.executionDescEn?.trim() || null,
    executionDescId: input.executionDescId?.trim() || null,
    executionImage1: input.executionImage1?.trim() || null,
    executionImage2: input.executionImage2?.trim() || null,
    executionCaptionEn: input.executionCaptionEn?.trim() || null,
    executionCaptionId: input.executionCaptionId?.trim() || null,
    outcomesTitleEn: input.outcomesTitleEn?.trim() || null,
    outcomesTitleId: input.outcomesTitleId?.trim() || null,
    outcomesDescEn: input.outcomesDescEn?.trim() || null,
    outcomesDescId: input.outcomesDescId?.trim() || null,
    metric1Value: input.metric1Value?.trim() || null,
    metric1LabelEn: input.metric1LabelEn?.trim() || null,
    metric1LabelId: input.metric1LabelId?.trim() || null,
    metric2Value: input.metric2Value?.trim() || null,
    metric2LabelEn: input.metric2LabelEn?.trim() || null,
    metric2LabelId: input.metric2LabelId?.trim() || null,
    metric3Value: input.metric3Value?.trim() || null,
    metric3LabelEn: input.metric3LabelEn?.trim() || null,
    metric3LabelId: input.metric3LabelId?.trim() || null,
    lockTitleEn: input.lockTitleEn?.trim() || null,
    lockTitleId: input.lockTitleId?.trim() || null,
    lockDescEn: input.lockDescEn?.trim() || null,
    lockDescId: input.lockDescId?.trim() || null,
    lockCtaLabelEn: input.lockCtaLabelEn?.trim() || null,
    lockCtaLabelId: input.lockCtaLabelId?.trim() || null,
    lockCtaHref: input.lockCtaHref?.trim() || null,
    outcomesFootnoteEn: input.outcomesFootnoteEn?.trim() || null,
    outcomesFootnoteId: input.outcomesFootnoteId?.trim() || null,
    seoTitleEn: input.seoTitleEn?.trim() || null,
    seoTitleId: input.seoTitleId?.trim() || null,
    seoDescriptionEn: input.seoDescriptionEn?.trim() || null,
    seoDescriptionId: input.seoDescriptionId?.trim() || null,
    content: input.content ?? "",
    authorId: input.authorId?.trim() || null,
    isActive: Boolean(input.isActive),
  };
}

async function ensureUniqueCaseStudySlug(_productId: string, baseSlug: string | null) {
  if (!baseSlug) return null;
  let candidate = baseSlug;
  let suffix = 2;
  while (
    await prisma.solutionProductCaseStudy.findFirst({
      where: { slug: candidate },
      select: { id: true },
    })
  ) {
    candidate = `${baseSlug}-${suffix}`;
    suffix += 1;
  }
  return candidate;
}

export async function createCaseStudy(productId: string, input: SolutionProductCaseStudyInput) {
  await requireDashboardUser();

  const highestOrder = await prisma.solutionProductCaseStudy.aggregate({
    _max: { order: true },
    where: { productId },
  });

  const data = mapCaseStudyData(input);
  const uniqueSlug = await ensureUniqueCaseStudySlug(productId, data.slug);
  const created = await prisma.solutionProductCaseStudy.create({
    data: {
      ...data,
      slug: uniqueSlug,
      productId,
      order: (highestOrder._max.order ?? -1) + 1,
    },
    include: {
      product: {
        select: {
          slug: true,
          solutionPage: { select: { slug: true } },
        },
      },
    },
  });

  revalidateCaseStudyPaths(created.product.solutionPage.slug, created.product.slug, created.slug);
  return { success: true as const, id: created.id };
}

export async function reorderCaseStudies(productId: string, orderedIds: string[]) {
  await requireDashboardUser();

  await prisma.$transaction(
    orderedIds.map((id, index) =>
      prisma.solutionProductCaseStudy.updateMany({
        where: { id, productId },
        data: { order: index },
      })
    )
  );

  const product = await prisma.solutionProduct.findUnique({
    where: { id: productId },
    select: { slug: true, solutionPage: { select: { slug: true } } },
  });
  revalidateCaseStudyPaths(product?.solutionPage.slug, product?.slug, null);
  return { success: true as const };
}

export async function updateCaseStudy(
  id: string,
  productId: string,
  input: SolutionProductCaseStudyInput
) {
  await requireDashboardUser();

  const data = mapCaseStudyData(input);
  const updated = await prisma.solutionProductCaseStudy.update({
    where: { id },
    data: {
      ...data,
      productId,
    },
    include: {
      product: {
        select: {
          slug: true,
          solutionPage: { select: { slug: true } },
        },
      },
    },
  });

  revalidateCaseStudyPaths(updated.product.solutionPage.slug, updated.product.slug, updated.slug);
  return { success: true as const, id: updated.id };
}

export async function deleteCaseStudy(id: string) {
  await requireDashboardUser();

  const existing = await prisma.solutionProductCaseStudy.findUnique({
    where: { id },
    include: {
      product: {
        select: {
          slug: true,
          solutionPage: { select: { slug: true } },
        },
      },
    },
  });

  await prisma.solutionProductCaseStudy.delete({ where: { id } });

  if (existing) {
    revalidateCaseStudyPaths(
      existing.product.solutionPage.slug,
      existing.product.slug,
      existing.slug
    );
  }
  return { success: true as const };
}

function revalidateCaseStudyPaths(
  solutionSlug?: string | null,
  productSlug?: string | null,
  caseStudySlug?: string | null
) {
  revalidatePath("/dashboard/case-studies");
  revalidatePath("/dashboard/solutions");
  revalidatePath("/insight");
  revalidatePath("/case-study");
  if (caseStudySlug) {
    revalidatePath(`/case-study/${caseStudySlug}`);
  }
  if (solutionSlug) {
    revalidatePath(`/solutions/${solutionSlug}`);
    if (productSlug) {
      revalidatePath(`/solutions/${solutionSlug}/${productSlug}`);
      if (caseStudySlug) {
        revalidatePath(`/solutions/${solutionSlug}/${productSlug}/${caseStudySlug}`);
      }
    }
  }
}
