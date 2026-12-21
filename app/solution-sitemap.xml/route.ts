import { prisma } from "@/lib/db";
import { buildBilingualUrlItems, renderUrlSetXml, xmlResponse, type SitemapUrlItem } from "@/lib/sitemap-xml";

export const dynamic = "force-dynamic";

export async function GET() {
  const items: SitemapUrlItem[] = [];

  try {
    const solutions = await prisma.solutionPage.findMany({
      where: { published: true },
      orderBy: { order: "asc" },
      select: {
        slug: true,
        updatedAt: true,
        products: {
          where: { isActive: true, slug: { not: null } },
          orderBy: { order: "asc" },
          select: { slug: true },
        },
      },
    });

    for (const sol of solutions) {
      items.push(...buildBilingualUrlItems(`/solutions/${sol.slug}`, sol.updatedAt, "weekly", 0.85));
      if (sol.slug === "the-brain") continue;

      for (const prod of sol.products) {
        if (!prod.slug) continue;
        items.push(
          ...buildBilingualUrlItems(`/solutions/${sol.slug}/${prod.slug}`, sol.updatedAt, "weekly", 0.8)
        );
      }
    }
  } catch {
    // Return empty urlset if DB is unreachable
  }

  return xmlResponse(renderUrlSetXml(items));
}
