import { prisma } from "@/lib/db";
import { SolutionPageManager } from "@/components/dashboard/solution-page-manager";
import type { SolutionPageInput } from "@/lib/solution-types";
import { getTypographyPresets } from "@/lib/typography";
import { getMockupPresets } from "@/lib/mockups";
import { getTheBrainPillars } from "@/lib/the-brain-server";

export const dynamic = "force-dynamic";

export default async function SolutionPagesDashboard() {
  const pages = await prisma.solutionPage.findMany({
    orderBy: [{ order: "asc" }, { badgeText: "asc" }],
    include: {
      benefits: { orderBy: { order: "asc" } },
      filters: { orderBy: { order: "asc" } },
      products: {
        orderBy: { order: "asc" },
        include: {
          gallery: { orderBy: { order: "asc" } },
          features: { orderBy: { order: "asc" } },
          locations: { orderBy: { order: "asc" } },
          caseStudies: { orderBy: { order: "asc" } },
          insights: {
            orderBy: { order: "asc" },
            include: { post: { select: { id: true, title: true, slug: true, excerpt: true, coverImage: true } } },
          },
        },
      },
      faqCategories: {
        orderBy: { order: "asc" },
        include: { items: { orderBy: { order: "asc" } } },
      },
    },
  });

  const [posts, typographyPresets, mockupPresets, brainPillars, splitWordRows] = await Promise.all([
    prisma.post.findMany({
      where: { published: true },
      orderBy: { createdAt: "desc" },
      select: { id: true, title: true, slug: true, excerpt: true, coverImage: true },
    }),
    getTypographyPresets(),
    getMockupPresets(true),
    getTheBrainPillars(),
    prisma.$queryRaw<Array<{ id: string; titleSplitWords: number | null }>>`
      SELECT "id", "titleSplitWords" FROM "SolutionProduct"
    `,
  ]);

  const splitWordMap = new Map(splitWordRows.map((row) => [row.id, row.titleSplitWords ?? 1]));
  const initialPages = (JSON.parse(JSON.stringify(pages)) as SolutionPageInput[]).map((page) => ({
    ...page,
    products: page.products.map((product) => ({
      ...product,
      titleSplitWords: product.id ? (splitWordMap.get(product.id) ?? product.titleSplitWords ?? 1) : (product.titleSplitWords ?? 1),
    })),
  }));
  return (
    <SolutionPageManager
      initialPages={initialPages}
      availablePosts={JSON.parse(JSON.stringify(posts))}
      typographyPresets={typographyPresets}
      mockupPresets={mockupPresets}
      initialBrainPillars={brainPillars}
    />
  );
}
