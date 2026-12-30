"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { FaqCategoryInput, SolutionProductInput } from "@/lib/solution-types";
import { resolveTypographyStyle, type TypographyPresetItem } from "@/lib/typography-defaults";
import { useLanguage } from "@/components/public/LanguageContext";
import { Billboard2dMockupPreview } from "@/components/public/mockups/Billboard2dMockupPreview";
import { Truck3dMockupPreview } from "@/components/public/mockups/Truck3dMockupPreview";
import { Showcase3dMockupPreview } from "@/components/public/mockups/Showcase3dMockupPreview";
import { Adsman3dMockupPreview } from "@/components/public/mockups/Adsman3dMockupPreview";
import { BlurredInsightGateCard } from "@/components/public/solutions/BlurredInsightGateCard";

type Translate = (english: string, indonesian: string) => string;

interface MovementProductDetailViewProps {
  product: SolutionProductInput;
  products: SolutionProductInput[];
  solutionBadge: string;
  solutionSlug: string;
  solutionFaqCategories: FaqCategoryInput[];
  typographyPresets?: TypographyPresetItem[];
  t: Translate;
  onSelectProduct: (slug: string) => void;
  onBackToSolution: () => void;
}

export function MovementProductDetailView({
  product,
  products,
  solutionBadge,
  solutionSlug,
  typographyPresets = [],
  t,
  onSelectProduct,
  onBackToSolution,
}: MovementProductDetailViewProps) {
  const [selectedCaseIdx, setSelectedCaseIdx] = useState(0);

  useEffect(() => {
    setSelectedCaseIdx(0);
  }, [product.slug]);

  const rawStudies = product.caseStudies ?? [];
  const sortedStudies = [...rawStudies].sort((a, b) => {
    const ta = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const tb = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return tb - ta;
  });
  const totalStudies = sortedStudies.length;
  const displayCount =
    totalStudies >= 9 ? 9 : totalStudies >= 6 ? 6 : totalStudies >= 3 ? 3 : totalStudies;
  const visibleStudies = sortedStudies.slice(0, displayCount);
  const rightCols = displayCount >= 9 ? 3 : displayCount >= 6 ? 2 : 1;
  const activeStudy = visibleStudies[selectedCaseIdx] ?? visibleStudies[0];

  const { localizePath } = useLanguage();
  const heroImage = product.detailHeroImage || product.imageUrl;
  const productName = t(product.nameEn, product.nameId);
  const nameWords = productName.trim().split(/\s+/).filter(Boolean);
  const splitCount = Math.max(0, Math.min(nameWords.length, product.titleSplitWords ?? 1));
  const firstWord = nameWords.slice(0, splitCount).join(" ");
  const restWords = nameWords.slice(splitCount).join(" ");

  const detailDescription = t(
    product.detailDescriptionEn ||
    "HIGH-DEFINITION MOVING DIGITAL BILLBOARDS TARGETING HIGH-DENSITY TRAFFIC CORRIDORS",
    product.detailDescriptionId ||
    "BILLBOARD DIGITAL BERGERAK DEFINISI TINGGI MENYASAR KORIDOR LALU LINTAS PADAT"
  );

  const showcaseTitle = t(
    product.showcaseTitleEn || `Meet the ${product.nameEn}`,
    product.showcaseTitleId || `Kenali ${product.nameId}`
  );
  const showcaseDescription = t(
    product.showcaseDescriptionEn || "Moving Screen Built to Be Seen",
    product.showcaseDescriptionId || "Layar Bergerak yang Dibuat untuk Terlihat"
  );
  const showcaseMedia = product.showcaseMediaUrl || heroImage;
  const showcaseMetaTitle = t(
    product.showcaseMetaTitleEn || "3D Rotate Animation",
    product.showcaseMetaTitleId || "Animasi Rotasi 3D"
  );
  const showcaseMetaDesc = t(
    product.showcaseMetaDescEn ||
    "Bright enough for daylight, sharp enough to read from a distance, and operated by a trained crew on a set route. This is what will carry your brand.",
    product.showcaseMetaDescId ||
    "Cukup terang untuk siang hari, cukup tajam untuk dibaca dari kejauhan, dan dioperasikan oleh kru terlatih di rute yang telah ditentukan. Inilah yang akan membawa brand Anda."
  );

  return (
    <>
      {/* SECTION 1: CENTERED EDITORIAL HERO BANNER */}
      <section
        className="moled-hero moled-hero--centered"
        aria-label={`${product.nameEn} Overview`}
        data-nav-theme="dark"
      >
        {heroImage && (
          <Image
            src={heroImage}
            alt={t(product.seoTitleEn || product.nameEn, product.seoTitleId || product.nameId)}
            fill
            priority
            sizes="100vw"
            style={{ objectFit: "cover", objectPosition: "center right", zIndex: 0, pointerEvents: "none" }}
          />
        )}
        <div className="moled-hero-content">
          <div className="hero-badge" style={resolveTypographyStyle("xs", typographyPresets)}>
            {solutionBadge}
          </div>

          <h1 className="hero-title" style={resolveTypographyStyle(product.heroTitleFontId || "3xl", typographyPresets)}>
            {firstWord ? <span className="highlight-yellow">{firstWord}</span> : null}
            {firstWord && restWords ? (
              <>
                {" "}
                <br />
              </>
            ) : null}
            {restWords ? <span>{restWords}</span> : null}
          </h1>

          <p className="hero-subtitle" style={resolveTypographyStyle(product.detailDescFontId || "lg", typographyPresets)}>
            {detailDescription}
          </p>
        </div>
      </section>

      {/* SECTION 4: 3D ROTATE ANIMATION / INTERACTIVE SHOWCASE */}
      <section className="moled-interactive-section" id="showcase">
        <div className="interactive-inner">
          <h2 className="interactive-h2" style={resolveTypographyStyle("2xl", typographyPresets)}>{showcaseTitle}</h2>
          <p className="interactive-sub" style={resolveTypographyStyle("lg", typographyPresets)}>{showcaseDescription}</p>

          <div className="interactive-stage">
            {product.mockupPreset?.isActive ? (
              product.mockupPreset.engineType === "3d_truck" ? (
                <Truck3dMockupPreview
                  configJson={product.mockupPreset.configJson}
                  ledScanlines={product.mockupPreset.ledScanlines}
                  productName={t(product.nameEn, product.nameId)}
                  t={t}
                />
              ) : product.mockupPreset.engineType === "3d_showcase" ? (
                <Showcase3dMockupPreview
                  configJson={product.mockupPreset.configJson}
                  ledScanlines={product.mockupPreset.ledScanlines}
                  productName={t(product.nameEn, product.nameId)}
                  t={t}
                />
              ) : product.mockupPreset.engineType === "3d_adsman" ? (
                <Adsman3dMockupPreview
                  configJson={product.mockupPreset.configJson}
                  ledScanlines={product.mockupPreset.ledScanlines}
                  productName={t(product.nameEn, product.nameId)}
                  t={t}
                />
              ) : (
                <Billboard2dMockupPreview
                  backgroundImageUrl={product.mockupPreset.backgroundImageUrl}
                  cornersJson={product.mockupPreset.cornersJson}
                  ledScanlines={product.mockupPreset.ledScanlines}
                  productName={t(product.nameEn, product.nameId)}
                  t={t}
                />
              )
            ) : product.showcaseMediaType === "video" ? (
              <video
                src={showcaseMedia}
                controls
                playsInline
                preload="metadata"
                className="interactive-car-img"
              />
            ) : (
              <Image
                src={showcaseMedia}
                alt={showcaseTitle}
                width={1080}
                height={540}
                className="interactive-car-img"
              />
            )}
          </div>

          <h3 className="interactive-meta-title" style={resolveTypographyStyle("xl", typographyPresets)}>{showcaseMetaTitle}</h3>
          <p className="interactive-meta-desc" style={resolveTypographyStyle("sm", typographyPresets)}>{showcaseMetaDesc}</p>
        </div>
      </section>

      {/* SECTION 5: CASE STUDY GALLERY (HIGHLIGHT LEFT + 3/6/9 THUMBNAIL GRID RIGHT) */}
      {visibleStudies.length > 0 && activeStudy && (
        <section className="moled-works-section moled-works-section--gallery" id="works">
          <div className="works-inner">
            <div className="works-header-centered">
              <h2 className="section-h2" style={resolveTypographyStyle("2xl", typographyPresets)}>
                {t(
                  product.worksTitleEn || "Real Campaigns. Moving Brand Stories.",
                  product.worksTitleId || "Kampanye Nyata. Cerita Brand yang Terbukti."
                )}
              </h2>
              <p className="section-desc" style={resolveTypographyStyle("md", typographyPresets)}>
                {t(
                  product.worksDescriptionEn ||
                    `See how brands deploy ${product.nameEn} to capture attention and connect with audiences across Indonesia.`,
                  product.worksDescriptionId ||
                    `Lihat bagaimana brand memanfaatkan ${product.nameId} untuk menarik perhatian dan menjangkau audiens di seluruh Indonesia.`
                )}
              </p>
            </div>

            <div className={`works-gallery-layout cols-${rightCols}`}>
              {/* Left Adaptive Highlight Card */}
              {(() => {
                const activeKey = activeStudy.slug || activeStudy.id;
                const activeHref = activeKey
                  ? `/case-study/${encodeURIComponent(activeKey)}`
                  : activeStudy.href || "#contact";

                return (
                  <Link href={localizePath(activeHref)} className="works-highlight-card">
                    <div className="works-highlight-media">
                      <Image
                        src={activeStudy.imageUrl || heroImage}
                        alt={activeStudy.clientName || activeStudy.titleEn}
                        fill
                        sizes="(max-width: 960px) 100vw, 50vw"
                      />
                    </div>
                    <div className="works-highlight-body">
                      <div className="works-highlight-copy">
                        <div className="works-highlight-kicker">
                          <strong>{activeStudy.clientName}</strong>
                          <span>{t(activeStudy.titleEn, activeStudy.titleId)}</span>
                        </div>
                        <p className="works-highlight-desc">
                          {t(activeStudy.descriptionEn, activeStudy.descriptionId)}
                        </p>
                      </div>
                      <span className="works-highlight-go" aria-hidden="true">
                        <ArrowRight size={18} strokeWidth={2.4} />
                      </span>
                    </div>
                  </Link>
                );
              })()}

              {/* Right Thumbnail Grid (3 / 6 / 9 cards) */}
              <div className={`works-thumb-grid cols-${rightCols}`}>
                {visibleStudies.map((study, idx) => {
                  const isActive = idx === selectedCaseIdx;
                  return (
                    <button
                      type="button"
                      key={study.id ?? `${study.titleEn}-${idx}`}
                      onClick={() => setSelectedCaseIdx(idx)}
                      className={`works-thumb-card${isActive ? " is-active" : ""}`}
                      aria-label={t(study.titleEn, study.titleId)}
                      aria-pressed={isActive}
                    >
                      <Image
                        src={study.imageUrl || heroImage}
                        alt={study.clientName || study.titleEn}
                        fill
                        sizes="(max-width: 960px) 33vw, 180px"
                      />
                      <span className="works-thumb-overlay">
                        <span>{study.clientName || t(study.titleEn, study.titleId)}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 5B: CAMPAIGN PERFORMANCE (GATED BLURRED PREVIEW) */}
      <section className="cs-outcomes-section moled-performance-section" id="performance">
        <div className="cs-container">
          <span className="cs-eyebrow" style={resolveTypographyStyle("xs", typographyPresets)}>
            {t("CAMPAIGN PERFORMANCE", "PERFORMA KAMPANYE")}
          </span>
          <div className="cs-split-head">
            <h2 style={resolveTypographyStyle("2xl", typographyPresets)}>
              {t("The Impact,", "Dampak Nyata,")}
              <br />
              {t("In Numbers.", "Dalam Angka.")}
            </h2>
            <p style={resolveTypographyStyle("lg", typographyPresets)}>
              {t(
                "Explore audience exposure and profile through interactive reporting. Select a metric or audience breakdown to change the visualization.",
                "Eksplorasi eksposur dan profil audiens melalui laporan interaktif kami."
              )}
            </p>
          </div>

          <BlurredInsightGateCard
            metric1Value="1.24M"
            metric1Label={t("Estimated Impressions", "Estimasi Impresi")}
            metric2Value="426K"
            metric2Label={t("Unique Reach", "Jangkauan Unik")}
            metric3Value="426K"
            metric3Label={t("Route Touchpoints", "Titik Temu Rute")}
            lockTitle={t("Want to see complete insight?", "Ingin melihat insight lengkap?")}
            lockDescription={t(
              "Discuss with our team to explore available campaign data, audience insights, and how a similar strategy can work for your brand.",
              "Diskusikan dengan tim kami untuk mengeksplorasi data kampanye, insight audiens, dan strategi serupa untuk brand Anda."
            )}
            ctaLabel={t("Request Campaign Insight", "Minta Insight Kampanye")}
            ctaHref="/contact"
          />

          <p className="cs-outcomes-footnote">
            {t(
              "What the data tells us: This is a demonstration of how a verified case study could connect delivery metrics with audience context. Insights should be written from the real report, not inferred from mock figures.",
              "Catatan data: Metrik di atas merupakan ilustrasi estimasi performa kampanye. Laporan lengkap dibagikan saat sesi konsultasi."
            )}
          </p>
        </div>
      </section>

      {/* SECTION 6: THE INSIGHT (4 COLUMNS) */}
      {(product.insights ?? []).some((item) => Boolean(item.post)) && (
        <section className="moled-guides-section" id="guides">
          <div className="guides-head-split">
            <div>
              <span className="guides-eyebrow" style={resolveTypographyStyle("xs", typographyPresets)}>
                {t("THE INSIGHT", "WAWASAN")}
              </span>
              <h2 className="section-h2" style={resolveTypographyStyle("2xl", typographyPresets)}>
                {t(
                  product.guidesTitleEn || "One clear objective.\nOne visible idea.",
                  product.guidesTitleId || "Satu tujuan jelas.\nSatu ide yang terlihat."
                )}
              </h2>
            </div>
            <p className="section-desc" style={resolveTypographyStyle("md", typographyPresets)}>
              {t(
                product.guidesDescriptionEn ||
                  "A concise view of the brand challenge and how the chosen media supported the communication objective.",
                product.guidesDescriptionId ||
                  "Ringkasan tantangan brand dan bagaimana media pilihan mendukung tujuan komunikasi."
              )}
            </p>
          </div>

          <div className="guides-grid">
            {(product.insights ?? []).map(
              (insight) =>
                insight.post && (
                  <Link
                    href={localizePath(`/blog/${insight.post.slug}`)}
                    className="guide-card"
                    key={insight.id ?? insight.postId}
                  >
                    <div className="guide-card-media">
                      <Image
                        src={insight.post.coverImage || heroImage}
                        alt={insight.post.title}
                        fill
                        sizes="(max-width: 860px) 100vw, 25vw"
                      />
                    </div>
                    <div className="guide-card-body">
                      <h3>{insight.post.title}</h3>
                      <p>
                        {insight.post.excerpt ||
                          t(
                            "Explore route strategy, creative best practices, and measurable results.",
                            "Pelajari strategi rute, praktik kreatif terbaik, dan hasil kampanye terukur."
                          )}
                      </p>
                      <span className="guide-card-more">
                        {t("READ MORE", "BACA SELENGKAPNYA")}
                      </span>
                    </div>
                  </Link>
                )
            )}
          </div>

          <nav className="guides-taxonomy" aria-label="Related topics">
            <Link href={localizePath("/our-solution")}>OOH</Link>
            <span>·</span>
            <Link href={localizePath(`/solutions/${solutionSlug}`)}>{solutionBadge}</Link>
            <span>·</span>
            <span>{productName}</span>
          </nav>
        </section >
      )
}

{/* SECTION 8: WAVE FINAL CTA */ }
<section className="moled-final-cta" id="contact" data-nav-theme="dark">
  <div className="split-card-container">
    <div className="split-card-cta">
      <h2 className="split-cta-h2" style={resolveTypographyStyle("2xl", typographyPresets)}>
        {t(product.ctaTitleEn || "Your city,", product.ctaTitleId || "Kota Anda,")}
        <br />
        <em>{t(product.ctaEmphasisEn || "our stage.", product.ctaEmphasisId || "panggung kami.")}</em>
      </h2>
      <p className="split-cta-desc" style={resolveTypographyStyle("lg", typographyPresets)}>
        {t(
          product.ctaDescriptionEn ||
          "Tell us about your brand and campaign goals – our team will put together the best mix of OOH, DOOH, and mobile ads to reach them.",
          product.ctaDescriptionId ||
          "Ceritakan tujuan brand dan kampanye Anda – tim kami akan menyusun kombinasi OOH, DOOH, dan iklan bergerak terbaik untuk menjangkaunya."
        )}
      </p>
      <a href={localizePath(product.ctaButtonHref || "/#contact")} className="btn-split-wa">
        {t(
          product.ctaButtonLabelEn || "Request a Proposal >",
          product.ctaButtonLabelId || "Minta Proposal >"
        )}
      </a>
    </div>
  </div>
</section>
    </>
  );
}
