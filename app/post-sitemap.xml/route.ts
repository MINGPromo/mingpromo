import { prisma } from "@/lib/db";
import { buildBilingualUrlItems, renderUrlSetXml, xmlResponse, type SitemapUrlItem } from "@/lib/sitemap-xml";

export const dynamic = "force-dynamic";

export async function GET() {
  const items: SitemapUrlItem[] = [];

  try {
    const posts = await prisma.post.findMany({
      where: { published: true },
      orderBy: { createdAt: "desc" },
      select: {
        slug: true,
        updatedAt: true,
      },
    });

    for (const post of posts) {
      items.push(...buildBilingualUrlItems(`/blog/${post.slug}`, post.updatedAt, "weekly", 0.75));
    }
  } catch {
    // Return empty urlset if DB is unreachable
  }

  return xmlResponse(renderUrlSetXml(items));
}
