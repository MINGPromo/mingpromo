import { prisma } from "@/lib/db";
import { LandingEditor } from "@/components/dashboard/landing-editor";
import { getTypographyPresets } from "@/lib/typography";
import { parseQuizResultsConfig } from "@/lib/quiz-results-defaults";

export const dynamic = "force-dynamic";

export default async function LandingDashboardPage() {
    const hero = await prisma.landingHero.findUnique({
        where: { id: "default" },
    });

    const metrics = await prisma.siteMetric.findMany({
        orderBy: { order: "asc" },
    });

    const tickers = await prisma.marqueeTicker.findMany({
        orderBy: { order: "asc" },
    });

    const layers = await prisma.connectionLayer.findMany({
        orderBy: { order: "asc" },
        include: { solutionPage: { select: { slug: true, published: true } } },
    });

    const solutions = await prisma.solutionPage.findMany({
        orderBy: [{ order: "asc" }, { badgeText: "asc" }],
        select: { id: true, slug: true, badgeText: true, published: true },
    });

    const [milestones, quizQuestions, contactCta, sectionHeaders, typographyPresets, quizResultsSetting] = await Promise.all([
        prisma.landingMilestone.findMany({ orderBy: { order: "asc" } }),
        prisma.landingQuizQuestion.findMany({
            orderBy: { order: "asc" },
            include: { options: { orderBy: { order: "asc" } } },
        }),
        prisma.landingContactCta.findUnique({ where: { id: "default" } }),
        prisma.landingSectionHeader.findMany(),
        getTypographyPresets(),
        prisma.setting.findUnique({ where: { key: "quiz_results_config" } }),
    ]);

    return (
        <LandingEditor
            initialHero={hero}
            initialMetrics={metrics}
            initialTickers={tickers}
            initialLayers={layers}
            initialMilestones={milestones}
            initialQuiz={quizQuestions}
            initialQuizResults={parseQuizResultsConfig(quizResultsSetting?.value)}
            initialContactCta={contactCta}
            initialSectionHeaders={sectionHeaders}
            solutions={solutions}
            typographyPresets={typographyPresets}
        />
    );
}

