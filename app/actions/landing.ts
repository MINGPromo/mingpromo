"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { requireDashboardUser } from "@/lib/dashboard-auth";
import type { LandingSectionHeaderData } from "@/lib/landing-section-defaults";

export async function getLandingData() {
    await requireDashboardUser();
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
    });

    return { hero, metrics, tickers, layers };
}

export async function updateLandingHero(data: {
    tagline?: string;
    heroImage?: string;
    headlineEn: string;
    headlineId: string;
    leadEn: string;
    leadId: string;
    seoTitleEn?: string;
    seoTitleId?: string;
    seoDescriptionEn?: string;
    seoDescriptionId?: string;
    headlineFontId?: string | null;
    leadFontId?: string | null;
}) {
    await requireDashboardUser();
    try {
        const result = await prisma.landingHero.upsert({
            where: { id: "default" },
            update: {
                tagline: data.tagline || "INSIDE OUT OF HOME",
                heroImage: data.heroImage?.trim() || "/assets/media/aset-3d-hero.webp",
                headlineEn: data.headlineEn,
                headlineId: data.headlineId,
                leadEn: data.leadEn,
                leadId: data.leadId,
                ...(data.seoTitleEn !== undefined ? { seoTitleEn: data.seoTitleEn } : {}),
                ...(data.seoTitleId !== undefined ? { seoTitleId: data.seoTitleId } : {}),
                ...(data.seoDescriptionEn !== undefined ? { seoDescriptionEn: data.seoDescriptionEn } : {}),
                ...(data.seoDescriptionId !== undefined ? { seoDescriptionId: data.seoDescriptionId } : {}),
                ...(data.headlineFontId !== undefined ? { headlineFontId: data.headlineFontId || null } : {}),
                ...(data.leadFontId !== undefined ? { leadFontId: data.leadFontId || null } : {}),
            },
            create: {
                id: "default",
                tagline: data.tagline || "INSIDE OUT OF HOME",
                heroImage: data.heroImage?.trim() || "/assets/media/aset-3d-hero.webp",
                headlineEn: data.headlineEn,
                headlineId: data.headlineId,
                leadEn: data.leadEn,
                leadId: data.leadId,
                seoTitleEn: data.seoTitleEn || "MING Media Promotion — Inside Out Of Home",
                seoTitleId: data.seoTitleId || "MING Media Promotion — Inside Out Of Home",
                seoDescriptionEn: data.seoDescriptionEn || "Indonesia's integrated OOH, DOOH, transit, and experiential media ecosystem.",
                seoDescriptionId: data.seoDescriptionId || "Ekosistem media luar ruang (OOH), DOOH, transit, dan experiential terintegrasi di Indonesia.",
                headlineFontId: data.headlineFontId || null,
                leadFontId: data.leadFontId || null,
            },
        });

        revalidatePath("/");
        revalidatePath("/dashboard/landing");
        return { success: true, data: result };
    } catch (error: any) {
        console.error("Failed to update Landing Hero:", error);
        return { success: false, error: error.message };
    }
}

export async function updateSiteMetrics(
    metrics: Array<{
        id?: string;
        targetNumber: number;
        suffix: string;
        formatComma: boolean;
        highlightEn: string;
        labelEn: string;
        highlightId: string;
        labelId: string;
        order?: number;
    }>
) {
    await requireDashboardUser();
    try {
        await prisma.siteMetric.deleteMany();

        for (let i = 0; i < metrics.length; i++) {
            const m = metrics[i];
            await prisma.siteMetric.create({
                data: {
                    targetNumber: Number(m.targetNumber) || 0,
                    suffix: m.suffix || "",
                    formatComma: Boolean(m.formatComma),
                    highlightEn: m.highlightEn || "",
                    labelEn: m.labelEn || "",
                    highlightId: m.highlightId || "",
                    labelId: m.labelId || "",
                    order: i,
                },
            });
        }

        revalidatePath("/");
        revalidatePath("/dashboard/landing");
        return { success: true };
    } catch (error: any) {
        console.error("Failed to update Site Metrics:", error);
        return { success: false, error: error.message };
    }
}

export async function updateMarqueeTickers(
    tickers: Array<{
        id?: string;
        productType: string;
        locationName: string;
        impressions: string;
        order?: number;
        isActive?: boolean;
    }>
) {
    await requireDashboardUser();
    try {
        await prisma.marqueeTicker.deleteMany();

        for (let i = 0; i < tickers.length; i++) {
            const t = tickers[i];
            await prisma.marqueeTicker.create({
                data: {
                    productType: t.productType || "",
                    locationName: t.locationName || "",
                    impressions: t.impressions || "",
                    order: i,
                    isActive: t.isActive !== false,
                },
            });
        }

        revalidatePath("/");
        revalidatePath("/dashboard/landing");
        return { success: true };
    } catch (error: any) {
        console.error("Failed to update Marquee Tickers:", error);
        return { success: false, error: error.message };
    }
}

export async function updateConnectionLayers(
    layers: Array<{
        id?: string;
        tabKey: string;
        badgeText: string;
        titleEn: string;
        titleId: string;
        descEn: string;
        descId: string;
        imageUrl: string;
        order?: number;
        solutionPageId?: string | null;
    }>
) {
    await requireDashboardUser();
    try {
        await prisma.connectionLayer.deleteMany();

        for (let i = 0; i < layers.length; i++) {
            const l = layers[i];
            await prisma.connectionLayer.create({
                data: {
                    tabKey: l.tabKey || `layer-${i + 1}`,
                    badgeText: l.badgeText || "",
                    titleEn: l.titleEn || "",
                    titleId: l.titleId || "",
                    descEn: l.descEn || "",
                    descId: l.descId || "",
                    imageUrl: l.imageUrl || "",
                    order: i,
                    solutionPageId: l.solutionPageId || null,
                },
            });
        }

        revalidatePath("/");
        revalidatePath("/dashboard/landing");
        return { success: true };
    } catch (error: any) {
        console.error("Failed to update Connection Layers:", error);
        return { success: false, error: error.message };
    }
}

export async function updateLandingMilestones(
    milestones: Array<{
        year: string;
        nameEn: string;
        nameId: string;
        descEn: string;
        descId: string;
        imageUrl: string;
        pos: string;
        isEndpoint?: boolean;
    }>
) {
    await requireDashboardUser();
    try {
        await prisma.landingMilestone.deleteMany();
        for (let i = 0; i < milestones.length; i++) {
            const m = milestones[i];
            await prisma.landingMilestone.create({
                data: {
                    year: m.year || "",
                    nameEn: m.nameEn || "",
                    nameId: m.nameId || "",
                    descEn: m.descEn || "",
                    descId: m.descId || "",
                    imageUrl: m.imageUrl || "/assets/media/milestones/mobile-led.webp",
                    pos: m.pos === "pos-above" ? "pos-above" : "pos-below",
                    isEndpoint: Boolean(m.isEndpoint),
                    order: i,
                },
            });
        }
        revalidatePath("/");
        revalidatePath("/dashboard/landing");
        return { success: true };
    } catch (error: any) {
        console.error("Failed to update Landing Milestones:", error);
        return { success: false, error: error.message };
    }
}

export async function updateLandingQuiz(
    questions: Array<{
        titleEn: string;
        titleId: string;
        subEn: string;
        subId: string;
        options: Array<{
            val: string;
            labelEn: string;
            labelId: string;
            subEn: string;
            subId: string;
            targetSolution?: string | null;
        }>;
    }>
) {
    await requireDashboardUser();
    try {
        await prisma.landingQuizQuestion.deleteMany();
        for (let i = 0; i < questions.length; i++) {
            const q = questions[i];
            const createdQ = await prisma.landingQuizQuestion.create({
                data: {
                    titleEn: q.titleEn || "",
                    titleId: q.titleId || "",
                    subEn: q.subEn || "",
                    subId: q.subId || "",
                    order: i,
                },
            });
            for (let j = 0; j < q.options.length; j++) {
                const o = q.options[j];
                await prisma.landingQuizOption.create({
                    data: {
                        questionId: createdQ.id,
                        val: o.val || `opt-${j + 1}`,
                        labelEn: o.labelEn || "",
                        labelId: o.labelId || "",
                        subEn: o.subEn || "",
                        subId: o.subId || "",
                        targetSolution: o.targetSolution || null,
                        order: j,
                    },
                });
            }
        }
        revalidatePath("/");
        revalidatePath("/dashboard/landing");
        return { success: true };
    } catch (error: any) {
        console.error("Failed to update Landing Quiz:", error);
        return { success: false, error: error.message };
    }
}

export async function updateQuizResultsConfig(resultsJson: string) {
    await requireDashboardUser();
    try {
        await prisma.setting.upsert({
            where: { key: "quiz_results_config" },
            update: { value: resultsJson },
            create: { key: "quiz_results_config", value: resultsJson },
        });
        revalidatePath("/");
        revalidatePath("/dashboard/landing");
        return { success: true };
    } catch (error: any) {
        console.error("Failed to update Quiz Results Config:", error);
        return { success: false, error: error.message };
    }
}

export async function updateLandingContactCta(data: {
    titleEn: string;
    titleId: string;
    emphasisEn: string;
    emphasisId: string;
    descEn: string;
    descId: string;
    buttonLabelEn: string;
    buttonLabelId: string;
    buttonHref: string;
}) {
    await requireDashboardUser();
    try {
        await prisma.landingContactCta.upsert({
            where: { id: "default" },
            update: {
                titleEn: data.titleEn || "Your city,",
                titleId: data.titleId || "Kota Anda,",
                emphasisEn: data.emphasisEn || "our stage.",
                emphasisId: data.emphasisId || "panggung kami.",
                descEn: data.descEn || "",
                descId: data.descId || "",
                buttonLabelEn: data.buttonLabelEn || "Request a Proposal >",
                buttonLabelId: data.buttonLabelId || "Minta Proposal >",
                buttonHref: data.buttonHref || "#solution-finder",
            },
            create: {
                id: "default",
                titleEn: data.titleEn || "Your city,",
                titleId: data.titleId || "Kota Anda,",
                emphasisEn: data.emphasisEn || "our stage.",
                emphasisId: data.emphasisId || "panggung kami.",
                descEn: data.descEn || "",
                descId: data.descId || "",
                buttonLabelEn: data.buttonLabelEn || "Request a Proposal >",
                buttonLabelId: data.buttonLabelId || "Minta Proposal >",
                buttonHref: data.buttonHref || "#solution-finder",
            },
        });
        revalidatePath("/");
        revalidatePath("/dashboard/landing");
        return { success: true };
    } catch (error: any) {
        console.error("Failed to update Landing Contact CTA:", error);
        return { success: false, error: error.message };
    }
}

export async function updateLandingSectionHeaders(headers: LandingSectionHeaderData[]) {
    await requireDashboardUser();
    try {
        for (const h of headers) {
            await prisma.landingSectionHeader.upsert({
                where: { id: h.id },
                update: {
                    eyebrowEn: h.eyebrowEn || "",
                    eyebrowId: h.eyebrowId || "",
                    titleEn: h.titleEn || "",
                    titleId: h.titleId || "",
                    subtitleEn: h.subtitleEn || "",
                    subtitleId: h.subtitleId || "",
                    descEn: h.descEn || "",
                    descId: h.descId || "",
                    eyebrowFontId: h.eyebrowFontId || null,
                    titleFontId: h.titleFontId || null,
                    subtitleFontId: h.subtitleFontId || null,
                    descFontId: h.descFontId || null,
                },
                create: {
                    id: h.id,
                    eyebrowEn: h.eyebrowEn || "",
                    eyebrowId: h.eyebrowId || "",
                    titleEn: h.titleEn || "",
                    titleId: h.titleId || "",
                    subtitleEn: h.subtitleEn || "",
                    subtitleId: h.subtitleId || "",
                    descEn: h.descEn || "",
                    descId: h.descId || "",
                    eyebrowFontId: h.eyebrowFontId || null,
                    titleFontId: h.titleFontId || null,
                    subtitleFontId: h.subtitleFontId || null,
                    descFontId: h.descFontId || null,
                },
            });
        }
        revalidatePath("/");
        revalidatePath("/dashboard/landing");
        return { success: true };
    } catch (error: any) {
        console.error("Failed to update Landing Section Headers:", error);
        return { success: false, error: error.message };
    }
}
