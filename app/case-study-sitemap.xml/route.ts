import { prisma } from "@/lib/db";
import { buildBilingualUrlItems, renderUrlSetXml, xmlResponse, type SitemapUrlItem } from "@/lib/sitemap-xml";

export const dynamic = "force-dynamic";

export async function GET() {
  const items: SitemapUrlItem[] = [];

  try {
    const studies = await prisma.solutionProductCaseStudy.findMany({
      where: {
        isActive: true,
        product: {
          isActive: true,
          solutionPage: { published: true },
        },
      },
      orderBy: [{ createdAt: "desc" }, { order: "asc" }],
      select: {
        id: true,
        slug: true,
        updatedAt: true,
      },
    });

    const seen = new Set<string>();
    for (const cs of studies) {
      const csSlug = cs.slug || cs.id;
      if (seen.has(csSlug)) continue;
      seen.add(csSlug);
      items.push(...buildBilingualUrlItems(`/case-study/${csSlug}`, cs.updatedAt, "monthly", 0.7));
    }
  } catch {
    // Return empty urlset if DB is unreachable
  }

  return xmlResponse(renderUrlSetXml(items));
}
