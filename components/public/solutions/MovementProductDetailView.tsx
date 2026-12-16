"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { FaqCategoryInput, SolutionProductInput } from "@/lib/solution-types";
import { resolveTypographyStyle, type TypographyPresetItem } from "@/lib/typography-defaults";
import { useLanguage } from "@/components/public/LanguageContext";
import { Billboard2dMockupPreview } from "@/components/public/mockups/Billboard2dMockupPreview";
import { Truck3dMockupPreview } from "@/components/public/mockups/Truck3dMockupPreview";
import { Showcase3dMockupPreview } from "@/components/public/mockups/Showcase3dMockupPreview";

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
  solutionFaqCategories,
  typographyPresets = [],
  t,
  onSelectProduct,
  onBackToSolution,
}: MovementProductDetailViewProps) {
  const worksGridRef = useRef<HTMLDivElement | null>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const updateWorksScrollState = () => {
    const el = worksGridRef.current;
    if (!el) return;
    setCanScrollPrev(el.scrollLeft > 4);
    setCanScrollNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    updateWorksScrollState();
  }, [product.caseStudies, product.slug]);

  // Semua FAQ bersifat Global (mengambil langsung dari FAQ Global)
  const faqCategories = solutionFaqCategories;

  const [activeFaqCategory, setActiveFaqCategory] = useState(
    faqCategories[0]?.id ?? faqCategories[0]?.key ?? ""
  );
  const [openFaqId, setOpenFaqId] = useState<string | null>(
    faqCategories[0]?.items?.[0]?.id ?? null
  );

  useEffect(() => {
    setActiveFaqCategory(faqCategories[0]?.id ?? faqCategories[0]?.key ?? "");
    setOpenFaqId(faqCategories[0]?.items?.[0]?.id ?? null);
  }, [faqCategories, product.slug]);

  const activeFaq =
    faqCategories.find((category) => (category.id ?? category.key) === activeFaqCategory) ?? faqCategories[0];

  const { localizePath } = useLanguage();
  const heroImage = product.detailHeroImage || product.imageUrl;
  const productName = t(product.nameEn, product.nameId);
  const nameWords = productName.trim().split(/\s+/);
  const firstWord = nameWords[0] || productName;
  const restWords = nameWords.slice(1).join(" ");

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
      {/* SECTION 1: HERO BANNER */}
      <section
        className="moled-hero"
        aria-label={`${product.nameEn} Overview`}
        style={{ backgroundImage: `url(${heroImage})` }}
        data-nav-theme="dark"
      >
        <div className="moled-hero-content">
          <nav className="hero-breadcrumb" aria-label="Breadcrumb">
            <Link href={localizePath("/")}>{t("Home", "Beranda")}</Link>
            <span>/</span>
            <Link href={localizePath("/our-solution")}>{t("Our Solution", "Solusi Kami")}</Link>
            <span>/</span>
            <button type="button" onClick={onBackToSolution}>
              {solutionBadge}
            </button>
            <span className="hero-breadcrumb-dash">-</span>
            <span className="active">{productName}</span>
          </nav>

          <div className="hero-badge" style={resolveTypographyStyle("xs", typographyPresets)}>{solutionBadge}</div>

          <h1 className="hero-title" style={resolveTypographyStyle(product.heroTitleFontId || "3xl", typographyPresets)}>
            <span className="highlight-yellow">{firstWord}</span>
            {restWords ? ` ${restWords}` : ""}
          </h1>

          <p className="hero-subtitle" style={resolveTypographyStyle(product.detailDescFontId || "lg", typographyPresets)}>{detailDescription}</p>

          <div className="hero-cta-group">
            <a
              href={localizePath(product.heroPrimaryCtaHref || product.href || "#contact")}
              className="btn-hero-primary"
            >
              {t(
                product.heroPrimaryCtaLabelEn || "Book Campaign",
                product.heroPrimaryCtaLabelId || "Pesan Kampanye"
              )}
            </a>
            <a
              href={
                !product.heroSecondaryCtaHref ||
                  product.heroSecondaryCtaHref === "#gallery" ||
                  product.heroSecondaryCtaHref === "#specs"
                  ? "#showcase"
                  : product.heroSecondaryCtaHref
              }
              className="btn-hero-secondary"
            >
              {t(
                product.heroSecondaryCtaLabelEn || "View Specs",
                product.heroSecondaryCtaLabelId || "Lihat Spesifikasi"
              )}
            </a>
          </div>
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

      {/* SECTION 5: FEATURED WORKS CAROUSEL */}
      {product.caseStudies && product.caseStudies.length > 0 && (
        <section className="moled-works-section" id="works">
          <div className="works-inner">
            <div className="works-header-row">
              <div className="section-head" style={{ marginBottom: 0 }}>
                <h2 className="section-h2" style={resolveTypographyStyle("2xl", typographyPresets)}>
                  {t(
                    product.worksTitleEn || "Real Campaigns. Proven Brand Stories.",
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
              {(canScrollPrev || canScrollNext) && (
                <div className="works-nav-group">
                  <button
                    type="button"
                    className="works-nav-btn"
                    aria-label="Previous featured work"
                    disabled={!canScrollPrev}
                    onClick={() =>
                      worksGridRef.current?.scrollBy({ left: -380, behavior: "smooth" })
                    }
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    className="works-nav-btn"
                    aria-label="Next featured work"
                    disabled={!canScrollNext}
                    onClick={() =>
                      worksGridRef.current?.scrollBy({ left: 380, behavior: "smooth" })
                    }
                  >
                    →
                  </button>
                </div>
              )}
            </div>

            <div className="works-grid" ref={worksGridRef} onScroll={updateWorksScrollState}>
              {product.caseStudies.map((study) => {
                const caseKey = study.slug || study.id;
                const targetHref =
                  caseKey && product.slug
                    ? `/solutions/${solutionSlug}/${encodeURIComponent(product.slug)}/${encodeURIComponent(caseKey)}`
                    : study.href || "#contact";
                return (
                  <Link
                    href={localizePath(targetHref)}
                    className="work-card"
                    key={study.id ?? study.titleEn}
                  >
                    <div className="work-card-media">
                      <Image
                        src={study.imageUrl || heroImage}
                        alt={study.clientName}
                        fill
                        sizes="(max-width: 860px) 100vw, 48vw"
                      />
                    </div>
                    <div className="work-card-body">
                      <h3 className="work-card-title">{t(study.titleEn, study.titleId)}</h3>
                      <p className="work-card-desc">
                        {t(study.descriptionEn, study.descriptionId)}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 6: GUIDES & INSIGHTS */}
      {(product.insights ?? []).some((item) => Boolean(item.post)) && (
        <section className="moled-guides-section" id="guides">
          <div className="section-head">
            <h2 className="section-h2" style={resolveTypographyStyle("2xl", typographyPresets)}>
              {t(
                product.guidesTitleEn || `${product.nameEn} Guides & Insights`,
                product.guidesTitleId || `Panduan & Insight ${product.nameId}`
              )}
            </h2>
            <p className="section-desc" style={resolveTypographyStyle("md", typographyPresets)}>
              {t(
                product.guidesDescriptionEn || "Read for detail insight",
                product.guidesDescriptionId || "Baca insight selengkapnya"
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

{/* SECTION 7: MODULAR FAQ ACCORDION */ }
{
  activeFaq && (
    <section className="solution-faq" id="faq">
      <h2 style={resolveTypographyStyle("2xl", typographyPresets)}>{t("Frequently Asked Questions", "Pertanyaan yang Sering Diajukan")}</h2>
      <div
        className="solution-faq-pills"
        role="tablist"
        aria-label={t("FAQ categories", "Kategori FAQ")}
      >
        {faqCategories.map((category) => {
          const categoryId = category.id ?? category.key;
          const activeId = activeFaq.id ?? activeFaq.key;
          const isActive = categoryId === activeId;
          return (
            <button
              type="button"
              role="tab"
              aria-selected={isActive}
              className={isActive ? "active" : ""}
              key={categoryId}
              onClick={() => {
                setActiveFaqCategory(categoryId);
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
