"use client";

import React, { useEffect, useRef, useState } from "react";
import { useLanguage } from "./LanguageContext";
import {
    defaultLandingSectionHeaders,
    type LandingSectionHeaderData,
} from "@/lib/landing-section-defaults";
import { resolveTypographyStyle, type TypographyPresetItem } from "@/lib/typography-defaults";

export interface MilestoneNode {
    id?: string;
    year: string;
    nameEn: string;
    nameId: string;
    descEn: string;
    descId: string;
    imageUrl: string;
    pos: string;
    isEndpoint?: boolean;
}

const MILESTONES: MilestoneNode[] = [
    { year: "1999", nameEn: "Neon Box", nameId: "Neon Box", descEn: "Our First Step in Outdoor Visibility", descId: "Langkah Pertama Kami dalam Visibilitas Luar Ruang", imageUrl: "/assets/media/milestones/neonbox new.png", pos: "pos-below" },
    { year: "2001", nameEn: "Mall Branding", nameId: "Mall Branding", descEn: "Bringing Brands Into Shopping Destinations", descId: "Menghadirkan Brand ke Berbagai Destinasi Belanja", imageUrl: "/assets/media/milestones/mall-branding.webp", pos: "pos-above" },
    { year: "2005", nameEn: "Billboard", nameId: "Billboard", descEn: "Expanding Brand Visibility Across City Roads", descId: "Memperluas Visibilitas Brand di Ruas Jalan Utama Kota", imageUrl: "/assets/media/milestones/billboard.webp", pos: "pos-below" },
    { year: "2010", nameEn: "Airport Videotron", nameId: "Airport Videotron", descEn: "Introducing Digital Advertising to Airport Environments", descId: "Menghadirkan Periklanan Digital ke Lingkungan Bandara", imageUrl: "/assets/media/milestones/airport.png", pos: "pos-above" },
    { year: "2014", nameEn: "The First LED Banner", nameId: "The First LED Banner", descEn: "Pioneering Suspended Digital Displays in Atriums", descId: "Mempelopori Layar Digital Gantung di Atrium", imageUrl: "/assets/media/milestones/the-first-led-banner.webp", pos: "pos-below" },
    { year: "2017", nameEn: "Mobile LED", nameId: "Mobile LED", descEn: "Taking Campaigns Directly to Audience Routes", descId: "Membawa Kampanye Langsung ke Rute Audiens", imageUrl: "/assets/media/milestones/mobile-led.webp", pos: "pos-above" },
    { year: "2020", nameEn: "Mobile Showcase", nameId: "Mobile Showcase", descEn: "Creating Moving Display Environments", descId: "Menciptakan Ruang Display Bergerak Interaktif", imageUrl: "/assets/media/milestones/mobile-showcase.webp", pos: "pos-below" },
    { year: "2022", nameEn: "Mobile Stage", nameId: "Mobile Stage", descEn: "Instant Event Capabilities Wherever Audiences Gather", descId: "Kapabilitas Panggung Instan di Titik Kumpul Audiens", imageUrl: "/assets/media/milestones/mobile-stage.webp", pos: "pos-above" },
    { year: "2025", nameEn: "Mobile Transformer", nameId: "Mobile Transformer", descEn: "Transforming Spaces into Brand Experiences", descId: "Mengubah Ruang Terbuka Menjadi Pengalaman Brand", imageUrl: "/assets/media/milestones/mobile-transformers.webp", pos: "pos-below" },
    { year: "2026", nameEn: "The Next Chapter", nameId: "Babak Berikutnya", descEn: "Continuing to Expand What's Possible in OOH Advertising", descId: "Terus Memperluas Batas Kemungkinan dalam Periklanan OOH", imageUrl: "/assets/media/milestones/mobile-transformers.webp", pos: "pos-above", isEndpoint: true },
];

export function MilestonesSection({
    items,
    header,
    forcedLang,
    typographyPresets = [],
}: {
    items?: MilestoneNode[];
    header?: LandingSectionHeaderData | null;
    forcedLang?: "en" | "id";
    typographyPresets?: TypographyPresetItem[];
}) {
    const h = header ?? defaultLandingSectionHeaders.milestones;
    const { locale: contextLocale, t: contextT } = useLanguage();
    const locale = forcedLang ?? contextLocale;
    const t = (en: string, id: string) => {
        if (forcedLang) return forcedLang === "id" && id ? id : en;
        return contextT(en, id);
    };
    const milestones = items && items.length > 0 ? items : MILESTONES;
    const [activeIndex, setActiveIndex] = useState(0);
    const [isInView, setIsInView] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const active = milestones[activeIndex] ?? milestones[0];
    const sectionRef = useRef<HTMLElement | null>(null);
    const timelineScrollRef = useRef<HTMLDivElement | null>(null);
    const nodeRefs = useRef<Array<HTMLButtonElement | null>>([]);
    const swipeStartRef = useRef<{ x: number; y: number } | null>(null);

    useEffect(() => {
        const sectionEl = sectionRef.current;
        if (!sectionEl || typeof IntersectionObserver === "undefined") return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                setIsInView(Boolean(entry?.isIntersecting));
            },
            { threshold: 0.3 }
        );
        observer.observe(sectionEl);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!isInView || isPaused || milestones.length <= 1) return;
        const prefersReducedMotion =
            typeof window !== "undefined" &&
            typeof window.matchMedia === "function" &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (prefersReducedMotion) return;

        const timer = window.setInterval(() => {
            setActiveIndex((prev) => (prev + 1) % milestones.length);
        }, 2000);

        return () => window.clearInterval(timer);
    }, [isInView, isPaused, milestones.length, activeIndex]);

    useEffect(() => {
        const container = timelineScrollRef.current;
        const activeNode = nodeRefs.current[activeIndex];
        if (!container || !activeNode) return;

        const targetScrollLeft =
            activeNode.offsetLeft - container.clientWidth / 2 + activeNode.offsetWidth / 2;
        container.scrollTo({
            left: Math.max(0, targetScrollLeft),
            behavior: "smooth",
        });
    }, [activeIndex]);

    const handleStageTouchStart = (e: React.TouchEvent) => {
        const touch = e.touches[0];
        if (!touch) return;
        swipeStartRef.current = { x: touch.clientX, y: touch.clientY };
    };

    const handleStageTouchEnd = (e: React.TouchEvent) => {
        const start = swipeStartRef.current;
        swipeStartRef.current = null;
        const touch = e.changedTouches[0];
        if (!start || !touch) return;

        const dx = touch.clientX - start.x;
        const dy = touch.clientY - start.y;
        if (Math.abs(dx) < 40 || Math.abs(dx) <= Math.abs(dy)) return;

        if (dx < 0) {
            setActiveIndex((prev) => Math.min(milestones.length - 1, prev + 1));
        } else {
            setActiveIndex((prev) => Math.max(0, prev - 1));
        }
    };

    return (
        <section
            ref={sectionRef}
            className="snap-section milestones-page-wrapper"
            id="milestones"
            data-nav-theme="dark"
            aria-label="Our Journey and Milestones"
        >
            <div className="milestones-inner-container">
                <div className="ms-header">
                    <div className="ms-heading-center">
                        <div className="ms-eyebrow" style={resolveTypographyStyle(h.eyebrowFontId || "xs", typographyPresets)}>
                            <span className="ms-yellow-dot" aria-hidden="true"></span>
                            <span className="ms-eyebrow-text" style={resolveTypographyStyle(h.eyebrowFontId || "xs", typographyPresets)}>
                                {t(h.eyebrowEn || "Our Journey", h.eyebrowId || "Perjalanan Kami")}
                            </span>
                        </div>
                        <h2 className="ms-title" style={resolveTypographyStyle(h.titleFontId || "2xl", typographyPresets)}>{t(h.titleEn || "MILESTONES", h.titleId || "MILESTONES")}</h2>
                        <p className="ms-subtitle" style={resolveTypographyStyle(h.descFontId || "lg", typographyPresets)}>
                            {t(
                                h.descEn ||
                                "From our first outdoor advertising formats to mobile media and experiential solutions, explore how MING Promotion's products have evolved to create new ways for brands to connect with audiences.",
                                h.descId ||
                                "Dari format iklan luar ruang pertama kami hingga media bergerak dan solusi eksperiensial, jelajahi bagaimana produk MING Promotion berevolusi menciptakan cara baru bagi brand untuk terhubung dengan audiens."
                            )}
                        </p>
                    </div>
                </div>

                {/* Stage Showcase */}
                <div
                    className="ms-stage"
                    aria-live="polite"
                    onMouseEnter={() => setIsPaused(true)}
                    onMouseLeave={() => setIsPaused(false)}
                    onTouchStart={(e) => {
                        setIsPaused(true);
                        handleStageTouchStart(e);
                    }}
                    onTouchEnd={(e) => {
                        handleStageTouchEnd(e);
                        setIsPaused(false);
                    }}
                >
                    <div className="ms-showcase" id="msShowcase">
                        <div className="ms-stage-media">
                            <img
                                id="msStageImg"
                                src={active.imageUrl}
                                alt={`${active.year} ${active.nameEn}`}
                                loading="lazy"
                                decoding="async"
                            />
                        </div>
                        <div className="ms-stage-info">
                            <div className="ms-stage-year" id="msStageYear">{active.year}</div>
                            <h3 className="ms-stage-name" id="msStageName">
                                {locale === "id" ? active.nameId : active.nameEn}
                            </h3>
                            <p className="ms-stage-desc" id="msStageDesc">
                                {locale === "id" ? active.descId : active.descEn}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Timeline Controls & Rail */}
                <div
                    className="ms-timeline-section"
                    onMouseEnter={() => setIsPaused(true)}
                    onMouseLeave={() => setIsPaused(false)}
                    onTouchStart={() => setIsPaused(true)}
                    onTouchEnd={() => setIsPaused(false)}
                >
                    <div className="ms-mobile-controls" aria-label="Mobile timeline navigation">
                        <button
                            className="ms-mob-btn"
                            type="button"
                            onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
                            disabled={activeIndex === 0}
                            aria-label="Previous milestone"
                        >
                            &#8592;
                        </button>
                        <span className="ms-mob-hint">{t("Tap or swipe timeline", "Ketuk atau geser linimasa")}</span>
                        <button
                            className="ms-mob-btn"
                            type="button"
                            onClick={() => setActiveIndex((prev) => Math.min(milestones.length - 1, prev + 1))}
                            disabled={activeIndex === milestones.length - 1}
                            aria-label="Next milestone"
                        >
                            &#8594;
                        </button>
                    </div>

                    <div ref={timelineScrollRef} className="ms-timeline-scroll" id="timelineTrack" tabIndex={0}>
                        <div className="ms-timeline-rail" role="tablist">
                            {milestones.map((item, idx) => {
                                const isActive = idx === activeIndex;
                                return (
                                    <button
                                        key={idx}
                                        ref={(el) => {
                                            nodeRefs.current[idx] = el;
                                        }}
                                        type="button"
                                        className={`ms-node ${item.pos} ${item.isEndpoint ? "is-endpoint" : ""} ${isActive ? "is-active" : ""}`}
                                        role="tab"
                                        aria-selected={isActive}
                                        onClick={() => setActiveIndex(idx)}
                                        onMouseEnter={() => setActiveIndex(idx)}
                                    >
                                        <span className="ms-node-dot" aria-hidden="true"></span>
                                        <span className="ms-node-label">
                                            <span className="ms-node-year">{item.year}</span>
                                            <span className="ms-node-name">
                                                {locale === "id" ? item.nameId : item.nameEn}
                                            </span>
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

