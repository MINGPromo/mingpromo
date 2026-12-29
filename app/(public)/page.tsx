import React from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { JsonLd } from "@/components/public/JsonLd";
import { buildFaqSchema, buildOrganizationSchema } from "@/lib/seo-schema";
import { SiteHeader } from "@/components/public/SiteHeader";
import { HeroSection } from "@/components/public/HeroSection";
import { ConnectionLayers } from "@/components/public/ConnectionLayers";
import { MilestonesSection, type MilestoneNode } from "@/components/public/MilestonesSection";
import { InsightEditorialSection } from "@/components/public/InsightEditorialSection";
import { SolutionFinderSection, type QuizQuestionItem } from "@/components/public/SolutionFinderSection";
import { ClientsTestimonialsSection } from "@/components/public/ClientsTestimonialsSection";
import { ContactCtaSection, type ContactCtaData } from "@/components/public/ContactCtaSection";
import { FaqSection } from "@/components/public/FaqSection";
import { SiteFooter } from "@/components/public/SiteFooter";
import { SectionNavDots } from "@/components/public/SectionNavDots";
import { getPublishedSolutionLinks } from "@/lib/solutions";
import { getRequestLocale } from "@/lib/locale-server";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { getTypographyPresets } from "@/lib/typography";
import { getLogoMarqueeSpeed } from "@/lib/logo-marquee-server";
import { parseQuizResultsConfig } from "@/lib/quiz-results-defaults";
import type { SolutionNavLink, FaqCategoryInput } from "@/lib/solution-types";
import type { LandingSectionHeaderData } from "@/lib/landing-section-defaults";
import type { HeroData } from "@/components/public/HeroSection";
import type { MetricItem } from "@/components/public/HeroStatsBar";
import type { TickerItem } from "@/components/public/HeroTickerRibbon";
import type { LayerItem } from "@/components/public/ConnectionLayers";
import type { DbClientItem, DbTestimonialItem } from "@/components/public/ClientsTestimonialsSection";
import type { DbInsightPost } from "@/components/public/InsightEditorialSection";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
    const locale = await getRequestLocale();
    try {
        const hero = await prisma.landingHero.findUnique({ where: { id: "default" } });
        const title =
            (locale === "id" ? hero?.seoTitleId?.trim() : hero?.seoTitleEn?.trim()) ||
            hero?.seoTitleEn ||
            "MING Media Promotion — Inside Out Of Home";
        const description =
            (locale === "id"
                ? hero?.seoDescriptionId?.trim() || hero?.leadId?.trim()
                : hero?.seoDescriptionEn?.trim() || hero?.leadEn?.trim()) ||
            "Indonesia's integrated OOH, DOOH, transit, and experiential media ecosystem.";
        return buildPageMetadata({
            path: "/",
            locale,
            title,
            description,
            image: hero?.heroImage,
        });
    } catch {
        return buildPageMetadata({
            path: "/",
            locale,
            title: "MING Media Promotion — Inside Out Of Home",
            description: "Indonesia's integrated OOH, DOOH, transit, and experiential media ecosystem.",
        });
    }
}

export default async function PublicHomePage() {
    let hero: HeroData | null = null;
    let metrics: MetricItem[] = [];
    let tickers: TickerItem[] = [];
    let layers: LayerItem[] = [];
    let solutionLinks: SolutionNavLink[] = [];
    let globalFaqs: FaqCategoryInput[] = [];
    let clients: DbClientItem[] = [];
    let testimonials: DbTestimonialItem[] = [];
    let posts: DbInsightPost[] = [];
    let milestones: MilestoneNode[] = [];
    let quizQuestions: QuizQuestionItem[] = [];
    let contactCta: ContactCtaData | null = null;
    let sectionHeaders: LandingSectionHeaderData[] = [];

    try {
        hero = await prisma.landingHero.findUnique({ where: { id: "default" } });
    } catch (e) {
        console.error("Failed to load LandingHero:", e);
    }

    try {
        metrics = await prisma.siteMetric.findMany({ orderBy: { order: "asc" } });
    } catch (e) {
        console.error("Failed to load SiteMetric:", e);
    }

    try {
        tickers = await prisma.marqueeTicker.findMany({
            where: { isActive: true },
            orderBy: { order: "asc" },
        });
    } catch (e) {
        console.error("Failed to load MarqueeTicker:", e);
    }

    try {
        layers = await prisma.connectionLayer.findMany({
            orderBy: { order: "asc" },
            include: { solutionPage: { select: { slug: true, published: true } } },
        });
    } catch (e) {
        console.error("Failed to load ConnectionLayer:", e);
    }

    try {
        solutionLinks = await getPublishedSolutionLinks();
    } catch (e) {
        console.error("Failed to load SolutionPage navigation:", e);
    }

    try {
        const rawFaqs = await prisma.faqCategory.findMany({
            where: { scope: "GLOBAL" },
            orderBy: { order: "asc" },
            include: { items: { where: { isActive: true }, orderBy: { order: "asc" } } },
        });
        globalFaqs = rawFaqs as unknown as FaqCategoryInput[];
    } catch (e) {
        console.error("Failed to load Global FAQs:", e);
    }

    try {
        clients = await prisma.client.findMany({
            where: { isActive: true, showOnLanding: true },
            orderBy: { order: "asc" },
            select: { id: true, name: true, logoUrl: true },
        });
    } catch (e) {
        console.error("Failed to load Clients:", e);
    }

    try {
        testimonials = await prisma.testimonial.findMany({
            where: { isActive: true, showOnLanding: true },
            orderBy: { order: "asc" },
            select: {
                id: true,
                quote: true,
                quoteEn: true,
                quoteId: true,
                author: true,
                role: true,
                company: true,
                avatarUrl: true,
                rating: true,
                client: { select: { id: true, name: true, logoUrl: true } },
            },
        });
    } catch (e) {
        console.error("Failed to load Testimonials:", e);
    }

    try {
        posts = await prisma.post.findMany({
            where: { published: true },
            orderBy: { createdAt: "desc" },
            select: { id: true, title: true, slug: true, excerpt: true, coverImage: true },
        });
    } catch (e) {
        console.error("Failed to load Insight Posts:", e);
    }

    try {
        milestones = await prisma.landingMilestone.findMany({ orderBy: { order: "asc" } });
    } catch (e) {
        console.error("Failed to load LandingMilestones:", e);
    }

    try {
        quizQuestions = await prisma.landingQuizQuestion.findMany({
            orderBy: { order: "asc" },
            include: { options: { orderBy: { order: "asc" } } },
        });
    } catch (e) {
        console.error("Failed to load LandingQuiz:", e);
    }

    try {
        contactCta = await prisma.landingContactCta.findUnique({ where: { id: "default" } });
    } catch (e) {
        console.error("Failed to load LandingContactCta:", e);
    }

    try {
        sectionHeaders = await prisma.landingSectionHeader.findMany();
    } catch (e) {
        console.error("Failed to load LandingSectionHeader:", e);
    }

    const headerMap = new Map(sectionHeaders.map((h) => [h.id, h]));
    const [typographyPresets, quizResultsSetting, marqueeSpeed, locale] = await Promise.all([
        getTypographyPresets(),
        prisma.setting.findUnique({ where: { key: "quiz_results_config" } }).catch(() => null),
        getLogoMarqueeSpeed(),
        getRequestLocale(),
    ]);
    const quizResults = parseQuizResultsConfig(quizResultsSetting?.value);
    const faqItems = globalFaqs.flatMap((category) =>
        (category.items || []).map((item) => ({
            question: locale === "id" ? item.questionId || item.questionEn : item.questionEn,
            answer: locale === "id" ? item.answerId || item.answerEn : item.answerEn,
        }))
    );

    return (
        <div className="landing-page-root">
            <JsonLd
                data={[
                    buildOrganizationSchema({
                        description:
                            (locale === "id"
                                ? hero?.seoDescriptionId || hero?.leadId || hero?.seoDescriptionEn
                                : hero?.seoDescriptionEn || hero?.leadEn) || undefined,
                        logo: "/assets/logos/ming-footer-logo.png",
                    }),
                    buildFaqSchema(faqItems),
                ]}
            />
            <SiteHeader active="home" solutionLinks={solutionLinks} />

            {/* Section 1: Hero Section */}
            <HeroSection heroData={hero} metrics={metrics} tickers={tickers} typographyPresets={typographyPresets} />

            {/* Section 2: Connection Layers */}
            <ConnectionLayers items={layers} header={headerMap.get("layers")} typographyPresets={typographyPresets} />

            {/* Section 3: Milestones */}
            <MilestonesSection items={milestones} header={headerMap.get("milestones")} typographyPresets={typographyPresets} />

            {/* Section 4: Our Insight */}
            <InsightEditorialSection posts={posts} />

            {/* Section 5: Solution Finder */}
            <SolutionFinderSection questions={quizQuestions} quizResults={quizResults} header={headerMap.get("quiz")} typographyPresets={typographyPresets} />

            {/* Section 6: Clients, Testimonials & CTA */}
            <section
                className="snap-section clients-cta-section"
                id="clients"
                data-nav-theme="dark"
                aria-label="Our Clients, Testimonials & Call to Action"
            >
                <ClientsTestimonialsSection
                    clients={clients}
                    testimonials={testimonials}
                    header={headerMap.get("testimonials")}
                    typographyPresets={typographyPresets}
                    marqueeSpeedPxPerSec={marqueeSpeed.landingSpeedPxPerSec}
                    embedded
                />
                <ContactCtaSection data={contactCta} embedded />
            </section>

            {/* Section 7: FAQ & Footer */}
            <section
                className="snap-section faq-footer-section"
                id="faq"
                aria-label="Frequently Asked Questions & Footer"
            >
                <FaqSection categories={globalFaqs} />
                <SiteFooter solutionLinks={solutionLinks} />
            </section>

            {/* Side Navigation Dots */}
            <SectionNavDots />
        </div>
    );
}

