"use client";

import React from "react";
import { useLanguage } from "./LanguageContext";
import { HeroStatsBar, MetricItem } from "./HeroStatsBar";
import { HeroTickerRibbon, TickerItem } from "./HeroTickerRibbon";
import { resolveTypographyStyle, type TypographyPresetItem } from "@/lib/typography-defaults";

export interface HeroData {
    headlineEn?: string | null;
    headlineId?: string | null;
    leadEn?: string | null;
    leadId?: string | null;
    tagline?: string | null;
    heroImage?: string | null;
    seoTitleEn?: string | null;
    seoTitleId?: string | null;
    seoDescriptionEn?: string | null;
    seoDescriptionId?: string | null;
    headlineFontId?: string | null;
    leadFontId?: string | null;
}

interface HeroSectionProps {
    heroData?: HeroData | null;
    metrics?: MetricItem[];
    tickers?: TickerItem[];
    forcedLang?: "en" | "id";
    typographyPresets?: TypographyPresetItem[];
}

export function HeroSection({ heroData, metrics, tickers, forcedLang, typographyPresets = [] }: HeroSectionProps) {
    const { t: contextT } = useLanguage();
    const t = (en: string, id: string) => {
        if (forcedLang) return forcedLang === "id" && id ? id : en;
        return contextT(en, id);
    };

    const headline = t(
        heroData?.headlineEn || "Connecting Brands with Audiences Since 1999.",
        heroData?.headlineId || "Menghubungkan Brand dengan Audiens Sejak 1999."
    );

    const description = t(
        heroData?.leadEn ||
            "The consumer journey is never confined to a single location. MING is here to bridge every touchpoint, ensuring your brand remains relevant, visible, and connected every step of the way.",
        heroData?.leadId ||
            "Perjalanan konsumen tidak pernah terbatas di satu lokasi. MING hadir menjembatani setiap titik temu, memastikan brand Anda tetap relevan, terlihat, dan terhubung di setiap langkah."
    );
    const hasCustomHeroImage = Boolean(heroData?.heroImage);
    const heroImage = heroData?.heroImage || "/assets/media/aset-3d-hero.webp";

    const rawTagline = (heroData?.tagline || "INSIDE OUT OF HOME").trim();
    const displayRows = (() => {
        if (rawTagline.includes("|")) {
            const parts = rawTagline.split("|").map((p) => p.trim()).filter(Boolean);
            return {
                line1: parts[0] || "",
                line2: parts[1] || "",
                line3: parts.slice(2).join(" "),
            };
        }
        const words = rawTagline.split(/\s+/).filter(Boolean);
        return {
            line1: words[0] || "",
            line2: words[1] || "",
            line3: words.slice(2).join(" "),
        };
    })();

    return (
        <section
            className={`snap-section hero-page-wrapper${hasCustomHeroImage ? " has-custom-hero-image" : ""}`}
            id="hero"
            aria-label="Hero Section"
        >
            {/* 3D HERO VISUAL */}
            <div className="hero-3d-visual" aria-hidden="true">
                <img
                    src={heroImage}
                    alt="MING 3D Visual"
                    className="hero-3d-img"
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                />
            </div>

            {/* HERO MAIN CONTENT SECTION */}
            <main className="hero-section">
                <div className="hero-inner-container">
                    <div className="hero-content-column">
                        {/* BIG DISPLAY TYPOGRAPHY */}
                        <div className="display-typography" aria-label={rawTagline}>
                            {displayRows.line1 && (
                                <div className="type-row row-inside">
                                    <span className="hero-word word-inside">{displayRows.line1}</span>
                                </div>
                            )}
                            {displayRows.line2 && (
                                <div className="type-row row-out">
                                    <span className="hero-word word-out">{displayRows.line2}</span>
                                </div>
                            )}
                            {displayRows.line3 && (
                                <div className="type-row row-home">
                                    <span className="hero-word word-home">{displayRows.line3}</span>
                                </div>
                            )}
                        </div>

                        {/* BOTTOM INTRO TEXT & VALUE PROPOSITION */}
                        <div className="hero-summary-block">
                            <h1 className="hero-headline" style={resolveTypographyStyle(heroData?.headlineFontId || "3xl", typographyPresets)}>{headline}</h1>
                            <p className="hero-description" style={resolveTypographyStyle(heroData?.leadFontId || "lg", typographyPresets)}>{description}</p>
                        </div>
                    </div>

                    {/* STATS BAR (4-COLUMN METRIC GRID) */}
                    <HeroStatsBar items={metrics} forcedLang={forcedLang} />
                </div>
            </main>

            {/* INFINITE PRODUCT & LOCATION IMPRESSIONS TICKER */}
            <HeroTickerRibbon items={tickers} />
        </section>
    );
}
