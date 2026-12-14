import { prisma } from "@/lib/db";
import type { SolutionNavLink } from "@/lib/solution-types";
import { getMockupPresets } from "@/lib/mockups";

export async function getPublishedSolutionLinks(): Promise<SolutionNavLink[]> {
  const rows = await prisma.solutionPage.findMany({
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

  return rows.map((row) =>
    row.slug === "the-brain" ? { ...row, products: [] } : row,
  );
}

export async function getSolutionBySlug(slug: string) {
  const [page, mockupPresets, globalFaqs] = await Promise.all([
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
    prisma.faqCategory.findMany({
      where: { scope: "GLOBAL" },
      orderBy: { order: "asc" },
      include: { items: { orderBy: { order: "asc" } } },
    }),
  ]);

  if (page) {
    const presetMap = new Map(mockupPresets.map((p) => [p.id, p]));
    page.products = page.products.map((product) => ({
      ...product,
      mockupPreset: product.mockupPresetId ? presetMap.get(product.mockupPresetId) ?? null : null,
    })) as typeof page.products;

    // Semua FAQ bersifat Global agar konsisten di seluruh halaman
    page.faqCategories = globalFaqs as unknown as typeof page.faqCategories;
  }

  return page;
}
