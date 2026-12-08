import { prisma } from "@/lib/db";
import { SolutionOverviewEditor } from "@/components/dashboard/solution-overview-editor";
import type { SolutionOverviewInput } from "@/app/actions/solution-overview";
import { solutionOverviewDefaults } from "@/lib/solution-overview-defaults";
import { getPublishedSolutionLinks } from "@/lib/solutions";
import { getTypographyPresets } from "@/lib/typography";

export const dynamic = "force-dynamic";

const fallback: SolutionOverviewInput = solutionOverviewDefaults;

export default async function SolutionOverviewDashboardPage() {
  const [overview, cards, solutionLinks, typographyPresets] = await Promise.all([
    prisma.solutionOverview.findUnique({ where: { id: "default" } }),
    prisma.solutionPage.findMany({
      where: { published: true },
      orderBy: [{ order: "asc" }, { badgeText: "asc" }],
      select: {
        id: true,
        slug: true,
        badgeText: true,
        navLabelEn: true,
        navLabelId: true,
        overviewHeadlineEn: true,
        overviewHeadlineId: true,
        heroImage: true,
      },
    }),
    getPublishedSolutionLinks(),
    getTypographyPresets(),
  ]);

  return (
    <SolutionOverviewEditor
      initial={(overview ? JSON.parse(JSON.stringify(overview)) : fallback) as SolutionOverviewInput}
      cards={cards}
      solutionLinks={solutionLinks}
      typographyPresets={typographyPresets}
    />
  );
}
