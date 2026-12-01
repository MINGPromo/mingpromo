import { prisma } from "@/lib/db";
import type { SolutionNavLink } from "@/lib/solution-types";
import { getMockupPresets } from "@/lib/mockups";

export async function getPublishedSolutionLinks(): Promise<SolutionNavLink[]> {
  return prisma.solutionPage.findMany({
    where: { published: true },
    orderBy: [{ order: "asc" }, { badgeText: "asc" }],
    select: {
      slug: true,
      badgeText: true,
      navLabelEn: true,
      navLabelId: true,
      products: {
        where: { isActive: true, slug: { not: null } },
        orderBy: { order: "asc" },
        select: { slug: true, nameEn: true, nameId: true },
      },
    },
  });
}

export async function getSolutionBySlug(slug: string) {
  const [page, mockupPresets] = await Promise.all([
    prisma.solutionPage.findUnique({
      where: { slug },
      include: {
        benefits: { orderBy: { order: "asc" } },
        filters: { orderBy: { order: "asc" } },
        products: {
          where: { isActive: true },
          orderBy: { order: "asc" },
          include: {
            gallery: { orderBy: { order: "asc" } },
            features: { orderBy: { order: "asc" } },
            locations: { orderBy: { order: "asc" } },
            caseStudies: { where: { isActive: true }, orderBy: { order: "asc" } },
            insights: {
              where: { post: { published: true } },
              orderBy: { order: "asc" },
              include: { post: { select: { id: true, title: true, slug: true, excerpt: true, coverImage: true } } },
            },
            faqCategories: {
              orderBy: { order: "asc" },
              include: { items: { orderBy: { order: "asc" } } },
            },
          },
        },
        faqCategories: {
          orderBy: { order: "asc" },
          include: { items: { orderBy: { order: "asc" } } },
        },
      },
    }),
    getMockupPresets(false),
  ]);

  if (page) {
    const presetMap = new Map(mockupPresets.map((p) => [p.id, p]));
    page.products = page.products.map((product) => ({
      ...product,
      mockupPreset: product.mockupPresetId ? presetMap.get(product.mockupPresetId) ?? null : null,
    })) as typeof page.products;
  }

  if (page && page.faqCategories.length === 0) {
    const globalFaqs = await prisma.faqCategory.findMany({
      where: { scope: "GLOBAL" },
      orderBy: { order: "asc" },
      include: { items: { orderBy: { order: "asc" } } },
    });
    if (globalFaqs.length > 0) {
      page.faqCategories = globalFaqs as unknown as typeof page.faqCategories;
    }
  }

  return page;
}
