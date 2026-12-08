"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import "@/styles/pages/insight-page.css";
import "@/styles/pages/solution-page.css";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import { useLanguage } from "@/components/public/LanguageContext";
import {
  parseInsightFilterConfig,
  type InsightOverviewInput,
} from "@/lib/insight-overview-defaults";
import type { SolutionNavLink } from "@/lib/solution-types";
import { resolveTypographyStyle, type TypographyPresetItem } from "@/lib/typography-defaults";

export interface InsightPostCard {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImage: string | null;
  solutionPageId: string | null;
  solutionPage?: {
    id: string;
    slug: string;
    badgeText: string;
  } | null;
}

export interface InsightSolutionPill {
  id: string;
  slug: string;
  badgeText: string;
}

interface InsightOverviewViewProps {
  overview: InsightOverviewInput;
  posts: InsightPostCard[];
  solutions: InsightSolutionPill[];
  solutionLinks: SolutionNavLink[];
  initialSolutionSlug?: string | null;
  typographyPresets?: TypographyPresetItem[];
  forcedLang?: "en" | "id";
  hideChrome?: boolean;
}

export function InsightOverviewView({
  overview,
  posts,
  solutions,
  solutionLinks,
  initialSolutionSlug = null,
  typographyPresets = [],
  forcedLang,
  hideChrome = false,
}: InsightOverviewViewProps) {
  const { t: contextT, localizePath } = useLanguage();
  const t = (en: string, id: string) => {
    if (forcedLang) return forcedLang === "id" && id ? id : en;
    return contextT(en, id);
  };

  const [activeSolutionSlug, setActiveSolutionSlug] = useState<string | null>(
    initialSolutionSlug || null
  );

  const filterSubtitles = useMemo(
    () => parseInsightFilterConfig(overview.filterConfigJson),
    [overview.filterConfigJson]
  );

  const subtitleBySlug = useMemo(
    () => new Map(filterSubtitles.map((item) => [item.slug, item])),
    [filterSubtitles]
  );

  const filteredPosts = useMemo(() => {
    if (!activeSolutionSlug) return posts;
    return posts.filter((post) => post.solutionPage?.slug === activeSolutionSlug);
  }, [activeSolutionSlug, posts]);

  const handleToggleSolution = (slug: string) => {
    setActiveSolutionSlug((prev) => (prev === slug ? null : slug));
  };

  return (
    <div className="insight-page-root">
      {!hideChrome && <SiteHeader active="insight" solutionLinks={solutionLinks} />}

      <main>
        {/* SECTION 1: HERO BANNER WITH YELLOW RIBBON */}
        <section
          className="insight-hero"
          data-nav-theme="dark"
          style={{
            backgroundImage: `url(${overview.heroImage || "/assets/media/eco-the-roadside.webp"})`,
          }}
        >
          <div className="insight-hero-overlay" aria-hidden="true" />
          <div className="insight-hero-inner">
            <div className="insight-hero-ribbon">
              <h1 style={resolveTypographyStyle("3xl", typographyPresets)}>{t(overview.heroTitleEn, overview.heroTitleId) || "INSIGHT."}</h1>
            </div>
            <div className="insight-hero-desc">
              <p style={resolveTypographyStyle("lg", typographyPresets)}>{t(overview.heroDescriptionEn, overview.heroDescriptionId)}</p>
            </div>
          </div>
        </section>

        {/* SECTION 2: 5 SOLUTION FILTER PILLS */}
        <section className="insight-filter-section" aria-label={t("Filter insights by solution", "Filter insight berdasarkan solusi")}>
          <div className="insight-filter-row">
            {solutions.map((sol) => {
              const isActive = activeSolutionSlug === sol.slug;
              const sub = subtitleBySlug.get(sol.slug);
              return (
                <div className="insight-filter-item" key={sol.id}>
                  <button
                    type="button"
                    aria-pressed={isActive}
                    className={`insight-filter-pill ${isActive ? "active" : ""}`}
                    onClick={() => handleToggleSolution(sol.slug)}
                  >
                    {sol.badgeText}
                  </button>
                  {sub && (
                    <p className="insight-filter-sub" style={resolveTypographyStyle("xs", typographyPresets)}>
                      {t(sub.subtitleEn, sub.subtitleId)}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* SECTION 3: 4-COLUMN BLOG POST GRID */}
        <section className="insight-grid-section" id="insights">
          <div className="insight-grid-header">
            <h2 style={resolveTypographyStyle("2xl", typographyPresets)}>{t(overview.sectionTitleEn, overview.sectionTitleId) || "INSIGHT"}</h2>
            {activeSolutionSlug && (
              <button
                type="button"
                className="insight-reset-btn"
                onClick={() => setActiveSolutionSlug(null)}
              >
                {t(`Show All (${posts.length})`, `Tampilkan Semua (${posts.length})`)}
              </button>
            )}
          </div>

          {filteredPosts.length > 0 ? (
            <div className="insight-grid">
              {filteredPosts.map((post) => (
                <Link href={localizePath(`/blog/${post.slug}`)} className="insight-card" key={post.id}>
                  <div className="insight-card-media">
                    <Image
                      src={post.coverImage || "/assets/media/eco-the-roadside.webp"}
                      alt={post.title}
                      fill
                      sizes="(max-width: 720px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    />
                  </div>
                  <div className="insight-card-body">
                    <h3 className="insight-card-title" style={resolveTypographyStyle("xl", typographyPresets)}>{post.title}</h3>
                    <p className="insight-card-excerpt" style={resolveTypographyStyle("sm", typographyPresets)}>
                      {post.excerpt ||
                        t(
                          "Read our latest outdoor advertising insights and campaign strategies.",
                          "Baca wawasan iklan luar ruang dan strategi kampanye terbaru kami."
                        )}
                    </p>
                    <span className="insight-card-more">{t("READ MORE", "BACA SELENGKAPNYA")}</span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="insight-empty">
              <p>
                {t(
                  "No insights found for this solution category yet.",
                  "Belum ada artikel insight untuk kategori solusi ini."
                )}
              </p>
              <button
                type="button"
                className="insight-reset-btn"
                onClick={() => setActiveSolutionSlug(null)}
              >
                {t("View All Insights", "Lihat Semua Insight")}
              </button>
            </div>
          )}

          {overview.internalLinkTextEn && (
            <div className="insight-internal-link">
              {t(overview.internalLinkTextEn, overview.internalLinkTextId)}
            </div>
          )}
        </section>

        {/* SECTION 4: FINAL CTA (UNIFIED WITH LANDING PAGE) */}
        <section className="solution-final-cta" id="contact" data-nav-theme="dark">
          <h2 style={resolveTypographyStyle("2xl", typographyPresets)}>
            {t(overview.ctaTitleEn || "Your city,", overview.ctaTitleId || "Kota Anda,")}
            <br />
            <em>{t(overview.ctaEmphasisEn || "our stage.", overview.ctaEmphasisId || "panggung kami.")}</em>
          </h2>
          <p style={resolveTypographyStyle("lg", typographyPresets)}>
            {t(
              overview.ctaDescriptionEn ||
                "Tell us about your brand and campaign goals – our team will put together the best mix of OOH, DOOH, and mobile ads to reach them.",
              overview.ctaDescriptionId ||
                "Ceritakan tujuan brand dan kampanye Anda – tim kami akan menyusun kombinasi OOH, DOOH, dan iklan bergerak terbaik untuk menjangkaunya."
            )}
          </p>
          <a href={localizePath(overview.ctaButtonHref || "/#contact")} className="solution-button solution-button-yellow">
            {t(overview.ctaButtonLabelEn || "Request a Proposal >", overview.ctaButtonLabelId || "Minta Proposal >")}
          </a>
        </section>
      </main>

      {!hideChrome && <SiteFooter solutionLinks={solutionLinks} />}
    </div>
  );
}
