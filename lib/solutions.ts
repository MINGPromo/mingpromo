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
    const [presetMap, publishedSolutionPosts, splitWordRows] = await Promise.all([
      Promise.resolve(new Map(mockupPresets.map((p) => [p.id, p]))),
      prisma.post.findMany({
        where: {
          published: true,
          solutionPageId: page.id,
        },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          coverImage: true,
          solutionProductId: true,
        },
      }),
      prisma.$queryRaw<Array<{ id: string; titleSplitWords: number | null }>>`
        SELECT "id", "titleSplitWords"
        FROM "SolutionProduct"
        WHERE "solutionPageId" = ${page.id}
      `,
    ]);
    const splitWordMap = new Map(splitWordRows.map((row) => [row.id, row.titleSplitWords ?? 1]));

    page.products = page.products.map((product) => {
      const specificPosts = publishedSolutionPosts.filter(
        (post) => post.solutionProductId === product.id
      );
      const generalPosts = publishedSolutionPosts.filter(
        (post) => !post.solutionProductId
      );
      const autoPosts = [...specificPosts, ...generalPosts].slice(0, 4);
      const autoInsights = autoPosts.map((post, idx) => ({
        id: post.id,
        productId: product.id,
        postId: post.id,
        order: idx,
        post: {
          id: post.id,
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          coverImage: post.coverImage,
        },
      }));

      return {
        ...product,
        titleSplitWords: splitWordMap.get(product.id) ?? 1,
        mockupPreset: product.mockupPresetId ? presetMap.get(product.mockupPresetId) ?? null : null,
        insights: autoInsights,
      };
    }) as typeof page.products;

    // Semua FAQ bersifat Global agar konsisten di seluruh halaman
    page.faqCategories = globalFaqs as unknown as typeof page.faqCategories;
  }

  return page;
}
