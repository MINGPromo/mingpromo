"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BarChart2, BarChart3, Bookmark, Briefcase, CheckCircle2, MapPin } from "lucide-react";
import "@/styles/pages/about-page.css";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import { FaqSection } from "@/components/public/FaqSection";
import { useLanguage } from "@/components/public/LanguageContext";
import {
  aboutJobOpeningDefaults,
  aboutMilestoneDefaults,
  aboutPageDefaults,
  type AboutJobOpeningInput,
  type AboutMilestoneInput,
  type AboutPageConfigInput,
} from "@/lib/about-defaults";
import type { FaqCategoryInput, SolutionNavLink } from "@/lib/solution-types";
import { resolveTypographyStyle, type TypographyPresetItem } from "@/lib/typography-defaults";

export function AboutPageView({
  config = aboutPageDefaults,
  milestones = aboutMilestoneDefaults,
  jobs = aboutJobOpeningDefaults,
  solutionLinks = [],
  typographyPresets = [],
  faqCategories = [],
  careerHref,
  sitemapHref,
  preview = false,
}: {
  config?: AboutPageConfigInput;
  milestones?: AboutMilestoneInput[];
  jobs?: AboutJobOpeningInput[];
  solutionLinks?: SolutionNavLink[];
  typographyPresets?: TypographyPresetItem[];
  faqCategories?: FaqCategoryInput[];
  careerHref?: string;
  sitemapHref?: string;
  preview?: boolean;
}) {
  const { t, localizePath } = useLanguage();
  const [savedJobKeys, setSavedJobKeys] = useState<Record<string, boolean>>({});

  const whoParagraphs = t(config.whoBodyEn, config.whoBodyId)
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const activeJobs = jobs.filter((job) => job.isActive);

  // Split milestones into S-curve rows: 3 + 3 + remaining (2)
  const rows: { items: AboutMilestoneInput[]; rowClass: string; kind: "first" | "mid" | "end" }[] = [];
  if (milestones.length > 0) {
    rows.push({
      items: milestones.slice(0, 3),
      rowClass: "about-timeline-row about-timeline-row-3 about-timeline-row-1",
      kind: "first",
    });
  }
  if (milestones.length > 3) {
    rows.push({
      items: milestones.slice(3, 6),
      rowClass: "about-timeline-row about-timeline-row-3 about-timeline-row-2-mid",
      kind: "mid",
    });
  }
  if (milestones.length > 6) {
    rows.push({
      items: milestones.slice(6),
      rowClass: "about-timeline-row about-timeline-row-2 about-timeline-row-3-end",
      kind: "end",
    });
  }

  return (
    <div className="about-page-root">
      {!preview && <SiteHeader active="about" solutionLinks={solutionLinks} />}

      <main>
        {/* SECTION 1: HERO */}
        <section
          className="about-hero"
          data-nav-theme="dark"
          style={{
            backgroundImage: `url(${config.heroImage || "/assets/media/eco-the-roadside.webp"})`,
          }}
        >
          <div className="about-hero-overlay" aria-hidden="true" />
          <div className="about-hero-stack">
            <div className="about-hero-ribbon">
              <h1 style={resolveTypographyStyle("3xl", typographyPresets)}>
                {t("ABOUT US.", "TENTANG KAMI.")}
              </h1>
            </div>
            <div className="about-hero-inner">
              <div className="about-hero-content">
                <p
                  className="about-hero-subtitle"
                  style={resolveTypographyStyle("lg", typographyPresets)}
                >
                  {t(config.heroSubtitleEn, config.heroSubtitleId)}
                </p>
                <div className="about-hero-actions">
                  <a
                    href={localizePath(config.heroPrimaryCtaHref || "#who-we-are")}
                    className="about-btn about-btn-teal"
                  >
                    {t(config.heroPrimaryCtaLabelEn, config.heroPrimaryCtaLabelId)}
                  </a>
                  <Link
                    href={localizePath(config.heroSecondaryCtaHref || "/our-solution")}
                    className="about-btn about-btn-ghost"
                  >
                    {t(config.heroSecondaryCtaLabelEn, config.heroSecondaryCtaLabelId)}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: WHO WE ARE */}
        <section
          className="about-who-section"
          id="who-we-are"
          aria-labelledby="about-who-heading"
        >
          <div className="about-who-grid">
            <div className="about-who-copy">
              <p className="about-eyebrow">
                {t(config.whoEyebrowEn, config.whoEyebrowId)}
              </p>
              <h2
                id="about-who-heading"
                className="about-who-heading"
                style={resolveTypographyStyle("2xl", typographyPresets)}
              >
                {t(config.whoTitleLine1En, config.whoTitleLine1Id)}{" "}
                <em>{t(config.whoTitleEmphasisEn, config.whoTitleEmphasisId)}</em>{" "}
                {t(config.whoTitleLine2En, config.whoTitleLine2Id)}
              </h2>
              <div className="about-who-paragraphs">
                {whoParagraphs.map((paragraph, idx) => (
                  <p
                    key={idx}
                    style={resolveTypographyStyle("md", typographyPresets)}
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>

            <div className="about-who-media">
              <Image
                src={config.whoImage || "/assets/media/about-who-we-are.webp"}
                alt={t(
                  "MING Promotion LED banner installations across Jakarta",
                  "Instalasi banner LED MING Promotion di Indonesia"
                )}
                fill
                sizes="(max-width: 960px) 100vw, 54vw"
                priority={!preview}
              />
            </div>
          </div>
        </section>

        {/* SECTION 3: THE JOURNEY (KEY MILESTONES) */}
        <section
          className="about-journey-section"
          id="journey"
          aria-labelledby="about-journey-heading"
        >
          <div className="about-journey-inner">
            <div className="about-journey-header">
              <div>
                <p className="about-journey-eyebrow">
                  <span>{t(config.journeyEyebrowEn, config.journeyEyebrowId)}</span>
                </p>
                <h2
                  id="about-journey-heading"
                  className="about-journey-heading"
                  style={resolveTypographyStyle("2xl", typographyPresets)}
                >
                  {t(config.journeyTitleLine1En, config.journeyTitleLine1Id)}{" "}
                  <em>{t(config.journeyTitleEmphasisEn, config.journeyTitleEmphasisId)}</em>
                </h2>
              </div>
              <p
                className="about-journey-desc"
                style={resolveTypographyStyle("md", typographyPresets)}
              >
                {t(config.journeyDescriptionEn, config.journeyDescriptionId)}
              </p>
            </div>

            <div className="about-timeline-canvas">
              {rows.map((row, rowIndex) => (
                <div className={row.rowClass} key={rowIndex}>
                  <span className="about-timeline-rail" aria-hidden="true" />
                  {row.kind === "first" && rows.length > 1 && (
                    <span className="about-timeline-uturn-right" aria-hidden="true" />
                  )}
                  {row.kind === "mid" && rows.length > 2 && (
                    <span className="about-timeline-uturn-left" aria-hidden="true" />
                  )}
                  {rowIndex === rows.length - 1 && (
                    <span className="about-timeline-end-tail" aria-hidden="true">
                      <span className="about-timeline-end-arrow" />
                    </span>
                  )}
                  {row.items.map((item, itemIndex) => (
                    <article
                      className={`about-milestone-card${item.isLatest ? " is-latest" : ""}`}
                      key={item.id ?? `${item.year}-${itemIndex}`}
                    >
                      <span className="about-milestone-node" aria-hidden="true">
                        <span className="about-milestone-dot" />
                        <span className="about-milestone-stem" />
                      </span>
                      <div className="about-milestone-thumb">
                        <Image
                          src={item.imageUrl || "/assets/media/milestones/neon-box.webp"}
                          alt={`MING Promotion ${item.year}`}
                          fill
                          sizes="(max-width: 960px) 110px, 140px"
                        />
                      </div>
                      <div className="about-milestone-body">
                        <h3 className="about-milestone-year">
                          <span>{item.year}</span>
                        </h3>
                        <p className="about-milestone-desc">
                          {t(item.descriptionEn, item.descriptionId)}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 4: CAREER AT MING */}
        <section
          className="about-career-section"
          id="career"
          aria-labelledby="about-career-heading"
        >
          <div className="about-career-inner">
            <div className="about-career-header">
              <div className="about-career-copy">
                <p className="about-journey-eyebrow">
                  <span>{t(config.careerEyebrowEn, config.careerEyebrowId)}</span>
                </p>
                <h2
                  id="about-career-heading"
                  className="about-career-heading"
                  style={resolveTypographyStyle("2xl", typographyPresets)}
                >
                  {t(config.careerTitleLine1En, config.careerTitleLine1Id)}
                  <br />
                  <em>{t(config.careerTitleEmphasisEn, config.careerTitleEmphasisId)}</em>
                </h2>
                <p
                  className="about-career-desc"
                  style={resolveTypographyStyle("md", typographyPresets)}
                >
                  {t(config.careerDescriptionEn, config.careerDescriptionId)}
                </p>
              </div>

              <div className="about-career-banner">
                <Image
                  src={config.careerImage || "/assets/media/about-career-banner.webp"}
                  alt={t("Career at MING Promotion", "Karir di MING Promotion")}
                  fill
                  sizes="(max-width: 960px) 100vw, 560px"
                />
              </div>
            </div>

            <div className="about-openings-head">
              <h3>{t(config.careerOpeningsTitleEn, config.careerOpeningsTitleId)}</h3>
            </div>

            {activeJobs.length > 0 ? (
              <div className="about-jobs-grid">
                {activeJobs.map((job, idx) => {
                  const jobKey = job.id ?? `${job.titleEn}-${idx}`;
                  const isSaved = Boolean(savedJobKeys[jobKey]);
                  const isHighlight = job.cardStyle === "highlight";
                  const highlights = t(job.highlightsEn, job.highlightsId)
                    .split(/\r?\n/)
                    .map((line) => line.trim())
                    .filter(Boolean);

                  return (
                    <article
                      className={`about-job-card${isHighlight ? " is-highlight" : ""}`}
                      key={jobKey}
                    >
                      {!isHighlight ? (
                        <div className="about-job-cover">
                          <Image
                            src={job.coverImage || "/assets/media/about-timeline/led-roadside.webp"}
                            alt={t(job.titleEn, job.titleId)}
                            fill
                            sizes="(max-width: 960px) 100vw, 33vw"
                          />
                        </div>
                      ) : (
                        <div className="about-job-highlight-top">
                          <span className="about-job-icon-box" aria-hidden="true">
                            <BarChart3 size={24} />
                          </span>
                          <div className="about-job-highlight-head">
                            <span className="about-job-dept">
                              {t(job.departmentEn, job.departmentId)}
                            </span>
                            <h4 className="about-job-title">{t(job.titleEn, job.titleId)}</h4>
                          </div>
                        </div>
                      )}

                      <div className="about-job-body">
                        {!isHighlight && (
                          <>
                            <span className="about-job-dept">
                              {t(job.departmentEn, job.departmentId)}
                            </span>
                            <h4 className="about-job-title">{t(job.titleEn, job.titleId)}</h4>
                          </>
                        )}

                        <p className="about-job-desc">
                          {t(job.descriptionEn, job.descriptionId)}
                        </p>

                        {isHighlight && highlights.length > 0 && (
                          <ul className="about-job-highlights">
                            {highlights.map((line, lineIdx) => (
                              <li key={lineIdx}>
                                <CheckCircle2 size={15} className="about-job-check" aria-hidden="true" />
                                <span>{line}</span>
                              </li>
                            ))}
                          </ul>
                        )}

                        <div className="about-job-meta">
                          <span>
                            <MapPin size={14} aria-hidden="true" />
                            {job.location}
                          </span>
                          <span>
                            <Briefcase size={14} aria-hidden="true" />
                            {job.employmentType}
                          </span>
                          <span>
                            <BarChart2 size={14} aria-hidden="true" />
                            {job.experience}
                          </span>
                        </div>

                        <div className="about-job-actions">
                          <Link
                            href={localizePath(job.applyHref || "/contact")}
                            className="about-job-apply-btn"
                          >
                            {t("Apply Now →", "Lamar Sekarang →")}
                          </Link>
                          <button
                            type="button"
                            aria-label={t("Save job", "Simpan lowongan")}
                            aria-pressed={isSaved}
                            onClick={() =>
                              setSavedJobKeys((prev) => ({ ...prev, [jobKey]: !prev[jobKey] }))
                            }
                            className={`about-job-bookmark-btn${isSaved ? " is-saved" : ""}`}
                          >
                            <Bookmark size={16} />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="about-jobs-empty">
                <div className="about-jobs-empty-icon" aria-hidden="true">
                  <Briefcase size={24} />
                </div>
                <h4 className="about-jobs-empty-title">
                  {t("No Open Positions Right Now", "Belum Ada Lowongan Tersedia Saat Ini")}
                </h4>
                <p className="about-jobs-empty-desc">
                  {t(
                    "There are currently no open positions available. Please check back later for future updates.",
                    "Saat ini belum ada posisi lowongan yang tersedia. Silakan cek kembali di lain waktu."
                  )}
                </p>
              </div>
            )}
          </div>
        </section>

        {/* SECTION 5: FAQ (after Job Vacancy) */}
        <FaqSection categories={faqCategories} />
      </main>

      {!preview && (
        <SiteFooter
          solutionLinks={solutionLinks}
          footerLinks={{ careerUrl: careerHref, sitemapUrl: sitemapHref }}
        />
      )}
    </div>
  );
}
