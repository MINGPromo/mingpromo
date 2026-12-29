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
import type {
  InsightCaseStudyCard,
  InsightPostCard,
  InsightSolutionPill,
} from "@/lib/insight-data";
import type { SolutionNavLink } from "@/lib/solution-types";
import { resolveTypographyStyle, type TypographyPresetItem } from "@/lib/typography-defaults";

export type { InsightCaseStudyCard, InsightPostCard, InsightSolutionPill };

interface InsightOverviewViewProps {
  overview: InsightOverviewInput;
  posts: InsightPostCard[];
  caseStudies?: InsightCaseStudyCard[];
  solutions: InsightSolutionPill[];
  solutionLinks: SolutionNavLink[];
  initialSolutionSlug?: string | null;
  sectionMode?: "overview" | "news" | "case-study";
  typographyPresets?: TypographyPresetItem[];
  forcedLang?: "en" | "id";
  hideChrome?: boolean;
}

export function InsightOverviewView({
  overview,
  posts,
  caseStudies = [],
  solutions,
  solutionLinks,
  initialSolutionSlug = null,
  sectionMode = "overview",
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

  const filteredCaseStudies = useMemo(() => {
    if (!activeSolutionSlug) return caseStudies;
    return caseStudies.filter((cs) => cs.solutionSlug === activeSolutionSlug);
  }, [activeSolutionSlug, caseStudies]);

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
        >
          <Image
            src={overview.heroImage || "/assets/media/eco-the-roadside.webp"}
            alt={
              sectionMode === "news"
                ? t("MING Promotion News & Articles", "Berita & Artikel MING Promotion")
                : sectionMode === "case-study"
                ? t("MING Promotion Case Studies", "Studi Kasus MING Promotion")
                : t(overview.heroTitleEn || "MING Promotion Insights", overview.heroTitleId || "Wawasan MING Promotion")
            }
            fill
            priority
            sizes="100vw"
            style={{ objectFit: "cover", objectPosition: "center", zIndex: 0, pointerEvents: "none" }}
          />
          <div className="insight-hero-overlay" aria-hidden="true" />
          <div className="insight-hero-inner">
            <div className="insight-hero-ribbon">
              <h1 style={resolveTypographyStyle("3xl", typographyPresets)}>
                {sectionMode === "news"
                  ? t("NEWS.", "BERITA.")
                  : sectionMode === "case-study"
                  ? t("CASE STUDY.", "STUDI KASUS.")
                  : t(overview.heroTitleEn, overview.heroTitleId) || "INSIGHT."}
              </h1>
            </div>
            <div className="insight-hero-desc">
              <p style={resolveTypographyStyle("lg", typographyPresets)}>
                {t(overview.heroDescriptionEn, overview.heroDescriptionId)}
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 2 & 3: INSIGHT OVERVIEW OR DEDICATED /blog OR /case-study VIEW */}
        {sectionMode === "overview" ? (
          <div className="insight-overview-wrapper">
            {/* NEWS (BLOG) SUMMARY — 4 cols x 2 rows (8 latest) */}
            <section className="insight-grid-section insight-overview-section" id="news">
              <div className="insight-grid-header">
                <Link href={localizePath("/blog")} className="insight-section-trigger">
                  <h2 style={resolveTypographyStyle("2xl", typographyPresets)}>
                    {t("NEWS", "BERITA")}
                  </h2>
                </Link>
                <Link href={localizePath("/blog")} className="insight-view-all-btn">
                  {t("View All →", "Lihat Semua →")}
                </Link>
              </div>

              {posts.length > 0 ? (
                <div className="insight-grid">
                  {posts.slice(0, 8).map((post) => (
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
                        <h3 className="insight-card-title">{post.title}</h3>
                        <p className="insight-card-excerpt">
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
                  <p>{t("No news articles published yet.", "Belum ada artikel berita yang dipublikasikan.")}</p>
                </div>
              )}
            </section>

            <hr className="insight-section-divider" />

            {/* CASE STUDY SUMMARY — 4 cols x 2 rows (8 latest) */}
            <section className="insight-grid-section insight-overview-section" id="case-study">
              <div className="insight-grid-header">
                <Link href={localizePath("/case-study")} className="insight-section-trigger">
                  <h2 style={resolveTypographyStyle("2xl", typographyPresets)}>
                    {t("CASE STUDY", "STUDI KASUS")}
                  </h2>
                </Link>
                <Link href={localizePath("/case-study")} className="insight-view-all-btn">
                  {t("View All →", "Lihat Semua →")}
                </Link>
              </div>

              {caseStudies.length > 0 ? (
                <div className="insight-grid">
                  {caseStudies.slice(0, 8).map((cs) => (
                    <Link
                      href={localizePath(`/case-study/${encodeURIComponent(cs.slug)}`)}
                      className="insight-card"
                      key={cs.id}
                    >
                      <div className="insight-card-media">
                        <Image
                          src={cs.coverImage || "/assets/media/eco-the-roadside.webp"}
                          alt={t(cs.titleEn, cs.titleId)}
                          fill
                          sizes="(max-width: 720px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        />
                      </div>
                      <div className="insight-card-body">
                        <h3 className="insight-card-title">{t(cs.titleEn, cs.titleId)}</h3>
                        <p className="insight-card-excerpt">
                          {t(cs.descriptionEn, cs.descriptionId) ||
                            t(
                              "Explore how brands achieved measurable impact across Indonesia.",
                              "Pelajari bagaimana brand meraih dampak terukur di seluruh Indonesia."
                            )}
                        </p>
                        <span className="insight-card-more">{t("READ MORE", "BACA SELENGKAPNYA")}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="insight-empty">
                  <p>{t("No case studies published yet.", "Belum ada studi kasus yang dipublikasikan.")}</p>
                </div>
              )}
            </section>
          </div>
        ) : (
          <>
            {/* DEDICATED /blog OR /case-study VIEW: 5 SOLUTION FILTER PILLS */}
            <section className="insight-filter-section" aria-label={t("Filter by solution", "Filter berdasarkan solusi")}>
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

            <section className="insight-grid-section" id="insights">
              <div className="insight-grid-header">
                <div className="insight-full-title-group">
                  <Link href={localizePath("/insight")} className="insight-back-overview-btn">
                    {t("← Back to Insight", "← Kembali ke Insight")}
                  </Link>
                  <h2 style={resolveTypographyStyle("2xl", typographyPresets)}>
                    {sectionMode === "news" ? t("NEWS", "BERITA") : t("CASE STUDY", "STUDI KASUS")}
                  </h2>
                </div>

                {activeSolutionSlug && (
                  <button
                    type="button"
                    className="insight-reset-btn"
                    onClick={() => setActiveSolutionSlug(null)}
                  >
                    {t("Show All", "Tampilkan Semua")}
                  </button>
                )}
              </div>

              {sectionMode === "news" ? (
                filteredPosts.length > 0 ? (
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
                          <h3 className="insight-card-title">{post.title}</h3>
                          <p className="insight-card-excerpt">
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
                    <p>{t("No news found for this solution category yet.", "Belum ada berita untuk kategori solusi ini.")}</p>
                    <button type="button" className="insight-reset-btn" onClick={() => setActiveSolutionSlug(null)}>
                      {t("View All News", "Lihat Semua Berita")}
                    </button>
                  </div>
                )
              ) : filteredCaseStudies.length > 0 ? (
                <div className="insight-grid">
                  {filteredCaseStudies.map((cs) => (
                    <Link
                      href={localizePath(`/case-study/${encodeURIComponent(cs.slug)}`)}
                      className="insight-card"
                      key={cs.id}
                    >
                      <div className="insight-card-media">
                        <Image
                          src={cs.coverImage || "/assets/media/eco-the-roadside.webp"}
                          alt={t(cs.titleEn, cs.titleId)}
                          fill
                          sizes="(max-width: 720px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        />
                      </div>
                      <div className="insight-card-body">
                        <h3 className="insight-card-title">{t(cs.titleEn, cs.titleId)}</h3>
                        <p className="insight-card-excerpt">
                          {t(cs.descriptionEn, cs.descriptionId) ||
                            t(
                              "Explore how brands achieved measurable impact across Indonesia.",
                              "Pelajari bagaimana brand meraih dampak terukur di seluruh Indonesia."
                            )}
                        </p>
                        <span className="insight-card-more">{t("READ MORE", "BACA SELENGKAPNYA")}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="insight-empty">
                  <p>{t("No case studies found for this solution category yet.", "Belum ada studi kasus untuk kategori solusi ini.")}</p>
                  <button type="button" className="insight-reset-btn" onClick={() => setActiveSolutionSlug(null)}>
                    {t("View All Case Studies", "Lihat Semua Studi Kasus")}
                  </button>
                </div>
              )}

              {overview.internalLinkTextEn && (
                <div className="insight-internal-link">
                  {t(overview.internalLinkTextEn, overview.internalLinkTextId)}
                </div>
              )}
            </section>
          </>
        )}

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
