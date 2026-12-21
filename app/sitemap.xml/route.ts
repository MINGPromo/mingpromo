import { prisma } from "@/lib/db";
import { getSiteUrl } from "@/lib/seo-metadata";
import { renderSitemapIndexXml, xmlResponse } from "@/lib/sitemap-xml";

export const dynamic = "force-dynamic";

export async function GET() {
  const siteUrl = getSiteUrl();
  const now = new Date();

  let latestSolutionDate = now;
  let latestCaseStudyDate = now;
  let latestPostDate = now;

  try {
    const [latestSolution, latestCaseStudy, latestPost] = await Promise.all([
      prisma.solutionPage.findFirst({
        where: { published: true },
        orderBy: { updatedAt: "desc" },
        select: { updatedAt: true },
      }),
      prisma.solutionProductCaseStudy.findFirst({
        where: { isActive: true },
        orderBy: { updatedAt: "desc" },
        select: { updatedAt: true },
      }),
      prisma.post.findFirst({
        where: { published: true },
        orderBy: { updatedAt: "desc" },
        select: { updatedAt: true },
      }),
    ]);

    if (latestSolution?.updatedAt) latestSolutionDate = latestSolution.updatedAt;
    if (latestCaseStudy?.updatedAt) latestCaseStudyDate = latestCaseStudy.updatedAt;
    if (latestPost?.updatedAt) latestPostDate = latestPost.updatedAt;
  } catch {
    // Fallback to current timestamp if DB is temporarily unreachable
  }

  const xml = renderSitemapIndexXml([
    { loc: `${siteUrl}/page-sitemap.xml`, lastmod: now },
    { loc: `${siteUrl}/solution-sitemap.xml`, lastmod: latestSolutionDate },
    { loc: `${siteUrl}/case-study-sitemap.xml`, lastmod: latestCaseStudyDate },
    { loc: `${siteUrl}/post-sitemap.xml`, lastmod: latestPostDate },
  ]);

  return xmlResponse(xml);
}
