"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { FaqCategoryInput, SolutionProductCaseStudyInput } from "@/lib/solution-types";
import { resolveTypographyStyle, type TypographyPresetItem } from "@/lib/typography-defaults";
import { useLanguage } from "@/components/public/LanguageContext";
import { BlurredInsightGateCard } from "@/components/public/solutions/BlurredInsightGateCard";

type Translate = (english: string, indonesian: string) => string;

interface CaseStudyDetailViewProps {
  caseStudy: SolutionProductCaseStudyInput;
  solutionBadge: string;
  solutionSlug: string;
  productName: string;
  productSlug: string;
  faqCategories?: FaqCategoryInput[];
  typographyPresets?: TypographyPresetItem[];
  t: Translate;
}

export function CaseStudyDetailView({
  caseStudy,
  solutionBadge,
  solutionSlug,
  productName,
  productSlug,
  faqCategories = [],
  typographyPresets = [],
  t,
}: CaseStudyDetailViewProps) {
  const [activeFaqCategory, setActiveFaqCategory] = useState(faqCategories[0]?.key ?? "");
  const [openFaqId, setOpenFaqId] = useState<string | null>(faqCategories[0]?.items?.[0]?.id ?? null);

  useEffect(() => {
    setActiveFaqCategory(faqCategories[0]?.key ?? "");
    setOpenFaqId(faqCategories[0]?.items?.[0]?.id ?? null);
  }, [faqCategories]);

  const activeFaq = useMemo(
    () => faqCategories.find((c) => c.key === activeFaqCategory) ?? faqCategories[0],
    [activeFaqCategory, faqCategories]
  );

  const { localizePath } = useLanguage();
  const heroImage = caseStudy.imageUrl || "/assets/solutions/the-movement/mobile-led.webp";
  const heroTitle = t(
    caseStudy.heroTitleEn || caseStudy.titleEn || "BRAND MOMENT",
    caseStudy.heroTitleId || caseStudy.titleId || "MOMEN BRAND"
  );
  const heroEmphasis = t(caseStudy.heroEmphasisEn || "", caseStudy.heroEmphasisId || "");
  const heroSubtitle = t(
    caseStudy.descriptionEn ||
      "High-definition outdoor campaign engineered to capture attention across key urban routes.",
    caseStudy.descriptionId ||
      "Kampanye luar ruang definisi tinggi yang dirancang untuk menarik perhatian di rute utama perkotaan."
  );

  const executionImg1 = caseStudy.executionImage1 || heroImage;
  const executionImg2 = caseStudy.executionImage2 || heroImage;

  return (
    <>
      {/* SECTION 1: HERO BANNER */}
      <section
        className="cs-hero"
        data-nav-theme="dark"
      >
        {heroImage && (
          <Image
            src={heroImage}
            alt={t(caseStudy.titleEn, caseStudy.titleId)}
            fill
            priority
            sizes="100vw"
            style={{ objectFit: "cover", objectPosition: "center right", zIndex: 0, pointerEvents: "none" }}
          />
        )}
        <div className="cs-hero-overlay" />
        <div className="cs-hero-inner">
          <nav className="cs-breadcrumb" aria-label="Breadcrumb">
            <Link href={localizePath("/")}>{t("HOME", "BERANDA")}</Link>
            <span>/</span>
            <Link href={localizePath(`/solutions/${solutionSlug}`)}>{solutionBadge}</Link>
            <span>/</span>
            <Link href={localizePath(`/solutions/${solutionSlug}/${productSlug}`)}>{productName.toUpperCase()}</Link>
            <span>/</span>
            <span className="active">{t(caseStudy.titleEn, caseStudy.titleId).toUpperCase()}</span>
          </nav>

          <div className="cs-hero-badge" style={resolveTypographyStyle("xs", typographyPresets)}>{solutionBadge}</div>

          <h1 className="cs-hero-title" style={resolveTypographyStyle("3xl", typographyPresets)}>
            {heroTitle}
            {heroEmphasis && (
              <>
                <br />
                <span className="cs-hero-emphasis">{heroEmphasis}</span>
              </>
            )}
          </h1>

          <p className="cs-hero-sub" style={resolveTypographyStyle("lg", typographyPresets)}>{heroSubtitle}</p>

          <div className="cs-hero-actions">
            <a href={localizePath(caseStudy.heroPrimaryCtaHref || "/#contact")} className="cs-btn-yellow">
              {t(
                caseStudy.heroPrimaryCtaLabelEn || "SIMILAR TO THIS? PLAN YOURS",
                caseStudy.heroPrimaryCtaLabelId || "RENCANAKAN KAMPANYE SERUPA"
              )}
            </a>
            <a
              href={localizePath(caseStudy.heroSecondaryCtaHref || `/solutions/${solutionSlug}/${productSlug}#works`)}
              className="cs-btn-teal"
            >
              {t(
                caseStudy.heroSecondaryCtaLabelEn || "SEE MORE WORKS",
                caseStudy.heroSecondaryCtaLabelId || "LIHAT KARYA LAINNYA"
              )}
            </a>
          </div>
        </div>
      </section>

      {/* SECTION 2: CAMPAIGN METADATA STRIP */}
      <section className="cs-meta-strip">
        <div className="cs-meta-grid">
          <div className="cs-meta-item">
            <span className="cs-meta-label">{t("Brand", "Brand")}</span>
            <strong className="cs-meta-value">{caseStudy.clientName || "Brand Partner"}</strong>
          </div>
          <div className="cs-meta-item">
            <span className="cs-meta-label">{t("Media", "Media")}</span>
            <strong className="cs-meta-value">{productName}</strong>
          </div>
          <div className="cs-meta-item">
            <span className="cs-meta-label">{t("Location", "Lokasi")}</span>
            <strong className="cs-meta-value">{caseStudy.location || "Jakarta"}</strong>
          </div>
          <div className="cs-meta-item">
            <span className="cs-meta-label">{t("Period", "Periode")}</span>
            <strong className="cs-meta-value">{caseStudy.period || "4 Weeks"}</strong>
          </div>
        </div>
      </section>

      {/* SECTION 3: THE STORY + 1+4 BENTO GALLERY (FIGMA: Case Studies.png) */}
      <section className="cs-story-section" id="execution">
        <div className="cs-container">
          <span className="cs-eyebrow" style={resolveTypographyStyle("xs", typographyPresets)}>{t("THE STORY", "CERITA KAMPANYE")}</span>
          <div className="cs-story-head">
            <h2 style={resolveTypographyStyle("2xl", typographyPresets)}>
              {t(
                caseStudy.storyTitleEn || "One clear objective. One visible idea.",
                caseStudy.storyTitleId || "Satu tujuan jelas. Satu ide yang terlihat nyata."
              )}
            </h2>
            <p style={resolveTypographyStyle("lg", typographyPresets)}>
              {t(
                caseStudy.storyLeadEn ||
                  caseStudy.challengeBodyEn ||
                  "A unified outdoor campaign built around high-impact visual presence and everyday commuter touchpoints.",
                caseStudy.storyLeadId ||
                  caseStudy.challengeBodyId ||
                  "Kampanye luar ruang terpadu yang dibangun di atas kehadiran visual kuat dan titik temu komuter sehari-hari."
              )}
            </p>
          </div>

          <hr className="cs-divider" />

          <div className="cs-bento-grid">
            <div className="cs-bento-main">
              <Image
                src={executionImg1}
                alt={t(caseStudy.titleEn, caseStudy.titleId)}
                fill
                sizes="(max-width: 860px) 100vw, 50vw"
              />
            </div>
            <div className="cs-bento-subgrid">
              <div className="cs-bento-tile">
                <Image
                  src={executionImg2}
                  alt={`${caseStudy.clientName} execution 1`}
                  fill
                  sizes="(max-width: 860px) 50vw, 25vw"
                />
              </div>
              <div className="cs-bento-tile">
                <Image
                  src={heroImage}
                  alt={`${caseStudy.clientName} execution 2`}
                  fill
                  sizes="(max-width: 860px) 50vw, 25vw"
                />
              </div>
              <div className="cs-bento-tile">
                <Image
                  src={executionImg1}
                  alt={`${caseStudy.clientName} execution 3`}
                  fill
                  sizes="(max-width: 860px) 50vw, 25vw"
                />
              </div>
              <div className="cs-bento-tile">
                <Image
                  src={executionImg2}
                  alt={`${caseStudy.clientName} execution 4`}
                  fill
                  sizes="(max-width: 860px) 50vw, 25vw"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: CAMPAIGN OUTCOMES (GATED BLURRED PREVIEW) */}
      <section className="cs-outcomes-section" id="outcomes">
        <div className="cs-container">
          <span className="cs-eyebrow" style={resolveTypographyStyle("xs", typographyPresets)}>{t("CAMPAIGN OUTCOMES", "HASIL KAMPANYE")}</span>
          <div className="cs-split-head">
            <h2 style={resolveTypographyStyle("2xl", typographyPresets)}>{t(caseStudy.outcomesTitleEn || "The Impact. In Numbers.", caseStudy.outcomesTitleId || "Dampak Kampanye. Dalam Angka.")}</h2>
            <p style={resolveTypographyStyle("lg", typographyPresets)}>
              {t(
                caseStudy.outcomesDescEn ||
                  "Explore how this campaign performs through measurable reach, traffic exposure, and multi-channel engagement.",
                caseStudy.outcomesDescId ||
                  "Lihat bagaimana kampanye ini bekerja melalui jangkauan terukur, eksposur lalu lintas, dan keterlibatan lintas kanal."
              )}
            </p>
          </div>

          <BlurredInsightGateCard
            metric1Value={caseStudy.metric1Value || "1.24M"}
            metric1Label={t(caseStudy.metric1LabelEn || "Estimated Impressions", caseStudy.metric1LabelId || "Estimasi Impresi")}
            metric2Value={caseStudy.metric2Value || "425K"}
            metric2Label={t(caseStudy.metric2LabelEn || "Unique Reach", caseStudy.metric2LabelId || "Jangkauan Unik")}
            metric3Value={caseStudy.metric3Value || "425K"}
            metric3Label={t(caseStudy.metric3LabelEn || "Route Touchpoints", caseStudy.metric3LabelId || "Titik Temu Rute")}
            lockTitle={t(caseStudy.lockTitleEn || "Want to see complete insight?", caseStudy.lockTitleId || "Ingin melihat insight lengkapnya?")}
            lockDescription={t(
              caseStudy.lockDescEn ||
                "Discuss with our team to explore available campaign data, audience insights, and how a similar strategy can work for your brand.",
              caseStudy.lockDescId ||
                "Diskusikan dengan tim kami untuk mengeksplorasi data kampanye, insight audiens, dan strategi serupa untuk brand Anda."
            )}
            ctaLabel={t(caseStudy.lockCtaLabelEn || "Request Campaign Insight", caseStudy.lockCtaLabelId || "Minta Insight Kampanye")}
            ctaHref={caseStudy.lockCtaHref || "/#contact"}
          />

          <p className="cs-outcomes-footnote">
            {t(
              caseStudy.outcomesFootnoteEn ||
                "*Metrics shown represent modeled performance estimates. Full campaign reports are shared during consultation.",
              caseStudy.outcomesFootnoteId ||
                "*Metrik di atas merupakan estimasi performa kampanye. Laporan lengkap dibagikan saat sesi konsultasi."
            )}
          </p>

          <hr className="cs-divider" />
        </div>
      </section>

      {/* SECTION 6: MODULAR FAQ */}
      {activeFaq && (
        <section className="solution-faq" id="faq">
          <h2 style={resolveTypographyStyle("2xl", typographyPresets)}>{t("Frequently Asked Questions", "Pertanyaan yang Sering Diajukan")}</h2>
          <div className="solution-faq-pills" role="tablist" aria-label={t("FAQ categories", "Kategori FAQ")}>
            {faqCategories.map((category) => {
              const isActive = category.key === activeFaq.key;
              return (
                <button
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={isActive ? "active" : ""}
                  key={category.id ?? category.key}
                  onClick={() => {
                    setActiveFaqCategory(category.key);
                    setOpenFaqId(category.items[0]?.id ?? null);
                  }}
                >
                  {t(category.labelEn, category.labelId)}
                </button>
              );
            })}
          </div>
          <h3>{t(activeFaq.labelEn, activeFaq.labelId)}</h3>
          <div className="solution-faq-list">
            {activeFaq.items.map((item, index) => {
              const itemKey = item.id ?? `${activeFaq.key}-${index}`;
              const isOpen = openFaqId === itemKey;
              return (
                <article className={isOpen ? "open" : ""} key={itemKey}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : itemKey)}
                  >
                    <span>
                      <b>Q:</b> {t(item.questionEn, item.questionId)}
                    </span>
                    <i aria-hidden="true">{isOpen ? "−" : "+"}</i>
                  </button>
                  <div className="solution-faq-answer" aria-hidden={!isOpen}>
                    <div className="solution-faq-answer-inner">
                      <p>{t(item.answerEn, item.answerId)}</p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* SECTION 7: WAVE FINAL CTA */}
      <section className="moled-final-cta" id="contact" data-nav-theme="dark">
        <div className="split-card-container">
          <div className="split-card-cta">
            <h2 className="split-cta-h2" style={resolveTypographyStyle("2xl", typographyPresets)}>
              {t("Your city,", "Kota Anda,")}
              <br />
              <em>{t("our stage.", "panggung kami.")}</em>
            </h2>
            <p className="split-cta-desc" style={resolveTypographyStyle("lg", typographyPresets)}>
              {t(
                "Tell us about your brand and campaign goals – our team will put together the best mix of OOH, DOOH, and mobile ads to reach them.",
                "Ceritakan tujuan brand dan kampanye Anda – tim kami akan menyusun kombinasi OOH, DOOH, dan iklan bergerak terbaik untuk menjangkaunya."
              )}
            </p>
            <a href={localizePath("/#contact")} className="btn-split-wa">
              {t("Request a Proposal >", "Minta Proposal >")}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
