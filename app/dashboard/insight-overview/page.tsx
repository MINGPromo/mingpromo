import { prisma } from "@/lib/db";
import { getInsightOverview } from "@/app/actions/insight-overview";
import { getPublishedSolutionLinks } from "@/lib/solutions";
import { InsightOverviewManager } from "@/components/dashboard/insight-overview-manager";

export const dynamic = "force-dynamic";

export default async function InsightOverviewDashboardPage() {
  const [overview, posts, solutions, solutionLinks] = await Promise.all([
    getInsightOverview(),
    prisma.post.findMany({
      where: { published: true },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        coverImage: true,
        solutionPageId: true,
        solutionPage: {
          select: { id: true, slug: true, badgeText: true },
        },
      },
    }),
    prisma.solutionPage.findMany({
      where: { published: true },
      orderBy: [{ order: "asc" }, { badgeText: "asc" }],
      select: { id: true, slug: true, badgeText: true },
    }),
    getPublishedSolutionLinks(),
  ]);

  return (
    <InsightOverviewManager
      initialOverview={overview}
      posts={posts}
      solutions={solutions}
      solutionLinks={solutionLinks}
    />
  );
}
