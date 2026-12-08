"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import { useLanguage } from "@/components/public/LanguageContext";
import { SolutionProductDetailView } from "@/components/public/solutions/SolutionProductDetailView";
import {
  normalizeFilterGroup,
  type SolutionFilterInput,
  type SolutionNavLink,
  type SolutionPageInput,
} from "@/lib/solution-types";
import { resolveTypographyStyle, type TypographyPresetItem } from "@/lib/typography-defaults";

function HeroTitle({ value, style }: { value: string; style?: React.CSSProperties }) {
  return (
    <h1 className="solution-hero-title" style={style}>
      {value}
    </h1>
  );
}

export function SolutionPageView({
  page,
  solutionLinks,
  initialProductSlug = null,
  preview = false,
  typographyPresets = [],
}: {
  page: SolutionPageInput;
  solutionLinks: SolutionNavLink[];
  initialProductSlug?: string | null;
  preview?: boolean;
  typographyPresets?: TypographyPresetItem[];
}) {
  const router = useRouter();
  const { t, localizePath } = useLanguage();
  const [activeLocation, setActiveLocation] = useState("all");
  const [activeMediaType, setActiveMediaType] = useState("all");
  const [mediaDropdownOpen, setMediaDropdownOpen] = useState(false);
  const mediaDropdownRef = useRef<HTMLDivElement>(null);
  const [activeProductSlug, setActiveProductSlug] = useState<string | null>(initialProductSlug);
  const [activeFaqCategory, setActiveFaqCategory] = useState(page.faqCategories[0]?.key ?? "");
  const [openFaqId, setOpenFaqId] = useState<string | null>(page.faqCategories[0]?.items[0]?.id ?? null);

  useEffect(() => {
    setActiveProductSlug(initialProductSlug);
  }, [initialProductSlug]);

  useEffect(() => {
    if (!mediaDropdownOpen) return;
    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (mediaDropdownRef.current && !mediaDropdownRef.current.contains(event.target as Node)) {
        setMediaDropdownOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMediaDropdownOpen(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mediaDropdownOpen]);

  const activeFaq = page.faqCategories.find((category) => category.key === activeFaqCategory) ?? page.faqCategories[0];
  const locationFilters = useMemo(
    () => page.filters.filter((f) => normalizeFilterGroup(f.group) === "location"),
    [page.filters],
  );
  const mediaFilters = useMemo(() => {
    const defined = page.filters.filter((f) => normalizeFilterGroup(f.group) === "media");
    if (defined.length > 0) return defined;
    return [
      { key: "digital", labelEn: "Digital", labelId: "Digital", group: "media" },
      { key: "static", labelEn: "Static", labelId: "Statis", group: "media" },
    ] satisfies SolutionFilterInput[];
  }, [page.filters]);
  const products = useMemo(
    () =>
      page.products.filter((product) => {
        const keys = product.filterKeys.split(/[\s,]+/).filter(Boolean);
        const matchesLocation = activeLocation === "all" || keys.includes(activeLocation);
        const matchesMedia = activeMediaType === "all" || keys.includes(activeMediaType);
        return matchesLocation && matchesMedia;
      }),
    [activeLocation, activeMediaType, page.products],
  );

  const introBody = t(page.introBodyEn, page.introBodyId).split(/\n\s*\n/).filter(Boolean);
  const activeProduct = page.products.find((product) => product.slug === activeProductSlug) ?? null;

  useEffect(() => {
    if (initialProductSlug) return;
    const hash = decodeURIComponent(window.location.hash.replace(/^#/, ""));
    if (hash && page.products.some((product) => product.slug === hash)) {
      router.replace(localizePath(`/solutions/${page.slug}/${encodeURIComponent(hash)}`));
    }
  }, [initialProductSlug, localizePath, page.products, page.slug, router]);

  const selectProduct = (slug: string) => {
    if (!slug) return;
    router.push(localizePath(`/solutions/${page.slug}/${encodeURIComponent(slug)}`));
  };

  const backToSolution = () => {
    router.push(localizePath(`/solutions/${page.slug}`));
  };

  return (
    <div className="solution-page-root">
      <SiteHeader active="solutions" solutionLinks={solutionLinks} />
      {preview && <div className="solution-preview-banner">Draft preview — halaman ini belum dipublikasikan.</div>}

      <main>
        {activeProduct ? (
          <SolutionProductDetailView
            product={activeProduct}
            products={page.products}
            solutionBadge={page.badgeText}
            solutionSlug={page.slug}
            solutionFaqCategories={page.faqCategories}
            typographyPresets={typographyPresets}
            t={t}
            onSelectProduct={selectProduct}
            onBackToSolution={backToSolution}
          />
        ) : <>
          {/* HERO SECTION MATCHING FIGMA: 750px height, pure yellow title, dynamic CMS image */}
          <section
            className="solution-hero"
            data-nav-theme="dark"
            style={{
              backgroundImage: `url(${page.heroImage})`,
            }}
          >
            <div className="solution-hero-overlay" aria-hidden="true" />
            <div className="solution-hero-content">
              <nav className="solution-breadcrumb" aria-label="Breadcrumb">
                <Link href={localizePath("/")}>{t("HOME", "BERANDA")}</Link>
                <span className="solution-breadcrumb-separator">/</span>
                <Link href={localizePath("/our-solution")}>{t("OUR SOLUTION", "SOLUSI KAMI")}</Link>
                <span className="solution-breadcrumb-separator">/</span>
                <span className="solution-breadcrumb-current">{page.badgeText || "THE ROADSIDE"}</span>
              </nav>
              <HeroTitle value={t(page.heroTitleEn, page.heroTitleId)} style={resolveTypographyStyle(page.heroTitleFontId || "3xl", typographyPresets)} />
              <p style={resolveTypographyStyle(page.heroDescFontId || "lg", typographyPresets)}>{t(page.heroDescriptionEn, page.heroDescriptionId)}</p>
              <div className="solution-hero-actions">
                <a href={localizePath(page.primaryCtaHref || "#products")} className="solution-button solution-button-teal">
                  {t(page.primaryCtaLabelEn, page.primaryCtaLabelId) || "EXPLORE MEDIA"}
                </a>
                <a href={localizePath(page.secondaryCtaHref || "/#contact")} className="solution-button solution-button-ghost">
                  {t(page.secondaryCtaLabelEn, page.secondaryCtaLabelId) || "PLAN YOUR CAMPAIGN"}
                </a>
              </div>
            </div>
          </section>

          {/* SECTION 2: INTRODUCTION (Figma: White background, 2 columns) */}
          <section className="solution-introduction" aria-labelledby="solution-intro-heading">
            <div className="solution-intro-copy">
              <p className="solution-eyebrow">{t(page.introEyebrowEn, page.introEyebrowId) || "INTRODUCTION"}</p>
              <h2 id="solution-intro-heading" style={resolveTypographyStyle(page.introTitleFontId || "2xl", typographyPresets)}>{t(page.introTitleEn, page.introTitleId)}</h2>
              {introBody.map((paragraph, index) => (
                <p key={index} style={resolveTypographyStyle(page.introBodyFontId || "md", typographyPresets)}>{paragraph}</p>
              ))}
            </div>
            <div className="solution-intro-image">
              <Image
                src={page.introImage || "/assets/media/eco-the-roadside.webp"}
                alt={t(page.introTitleEn, page.introTitleId)}
                fill
                sizes="(max-width: 1024px) 100vw, 544px"
              />
            </div>
          </section>

          {/* SECTION 3: WHY CHOOSE / BENEFITS (Figma: Pitch Black background, Single White 5-Column Card) */}
          <section className="solution-benefits" data-nav-theme="dark" aria-labelledby="solution-benefits-title">
            <div className="solution-benefits-inner">
              <div className="solution-benefits-heading">
                <h2 id="solution-benefits-title">{t(page.benefitsTitleEn, page.benefitsTitleId)}</h2>
                <p>{t(page.benefitsDescriptionEn, page.benefitsDescriptionId)}</p>
              </div>

              {page.benefits.length > 0 && (
                <div
                  className="solution-benefit-grid"
                  style={{ "--benefit-count": Math.min(page.benefits.length, 5) } as React.CSSProperties}
                >
                  {page.benefits.map((benefit) => (
                    <article key={benefit.id ?? `${benefit.titleEn}-${benefit.titleId}`}>
                      <h3>{t(benefit.titleEn, benefit.titleId)}</h3>
                      <p>{t(benefit.descriptionEn, benefit.descriptionId)}</p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* EXPLORE LOCATIONS / PRODUCTS SECTION (UNIFIED ACROSS ALL SOLUTIONS) */}
          <section className="solution-products" id="products">
            <div className="solution-products-heading">
              <h2>{t(page.productsTitleEn, page.productsTitleId)}</h2>
              <p>{t(page.productsDescriptionEn, page.productsDescriptionId)}</p>
            </div>

            {(page.filters.length > 0 || page.products.length > 0) && (
              <div className="solution-filter-row">
                <div className="solution-filter-pills" role="group" aria-label={t("Filter locations", "Filter lokasi")}>
                  <button type="button" className={activeLocation === "all" ? "active" : ""} onClick={() => setActiveLocation("all")}>
                    {t("All Locations", "Semua Lokasi")}
                  </button>
                  {locationFilters.map((filter) => (
                    <button type="button" key={filter.id ?? filter.key} className={activeLocation === filter.key ? "active" : ""} onClick={() => setActiveLocation(filter.key)}>
                      {t(filter.labelEn, filter.labelId)}
                    </button>
                  ))}
                </div>
                <div className={`solution-filter-dropdown${mediaDropdownOpen ? " is-open" : ""}`} ref={mediaDropdownRef}>
                  <button
                    type="button"
                    className={`solution-filter-dropdown-trigger${activeMediaType !== "all" ? " is-filtered" : ""}`}
                    aria-haspopup="listbox"
                    aria-expanded={mediaDropdownOpen}
                    aria-label={t("Media type", "Jenis media")}
                    onClick={() => setMediaDropdownOpen((open) => !open)}
                  >
                    <span>
                      {(() => {
                        const selected = mediaFilters.find((f) => f.key === activeMediaType);
                        return selected ? t(selected.labelEn, selected.labelId) : t("All Media Types", "Semua Jenis Media");
                      })()}
                    </span>
                    <svg className="solution-filter-dropdown-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </button>
                  {mediaDropdownOpen && (
                    <div className="solution-filter-dropdown-menu" role="listbox" aria-label={t("Media type", "Jenis media")}>
                      {[
                        { key: "all", label: t("All Media Types", "Semua Jenis Media") },
                        ...mediaFilters.map((filter) => ({
                          key: filter.key,
                          label: t(filter.labelEn, filter.labelId),
                        })),
                      ].map((option) => {
                        const isSelected = activeMediaType === option.key;
                        return (
                          <button
                            key={option.key}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            className={`solution-filter-dropdown-item${isSelected ? " active" : ""}`}
                            onClick={() => {
                              setActiveMediaType(option.key);
                              setMediaDropdownOpen(false);
                            }}
                          >
                            <span>{option.label}</span>
                            {isSelected && (
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <polyline points="20 6 9 17 4 12" />
                              </svg>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {products.length > 0 ? (
              <>
                <div className="solution-product-grid">
                  {products.map((product, index) => {
                    const targetHref = product.slug
                      ? `/solutions/${page.slug}/${encodeURIComponent(product.slug)}`
                      : product.href || "/#contact";
                    return (
                      <Link href={localizePath(targetHref)} className="solution-product-card" key={product.id ?? `${product.nameEn}-${index}`}>
                        <div className="solution-product-media">
                          <Image src={product.detailHeroImage || product.imageUrl} alt={t(product.imageAltEn, product.imageAltId)} fill sizes="(max-width: 720px) 100vw, (max-width: 1024px) 50vw, 33vw" />
                          {product.tagLabelEn && <span className="solution-product-city-badge">{t(product.tagLabelEn, product.tagLabelId)}</span>}
                        </div>
                        <div className="solution-product-footer-bar">{t(product.nameEn, product.nameId)}</div>
                      </Link>
                    );
                  })}
                </div>
                {page.products.length > 6 && (
                  <div className="solution-products-more">
                    <button
                      type="button"
                      className="solution-button solution-button-teal"
                      onClick={() => {
                        setActiveLocation("all");
                        setActiveMediaType("all");
                      }}
                    >
                      {t("More Locations", "Lebih Banyak Lokasi")}
                    </button>
                  </div>
                )}
              </>
            ) : (
              <p className="solution-empty">{t("No media matches this filter.", "Tidak ada media yang sesuai dengan filter ini.")}</p>
            )}
          </section>
        </>}

        {/* FAQ SECTION MATCHING FIGMA: Centered heading, Yellow active pill, Cyan inactive pills, clean accordion */}
        {!activeProduct && activeFaq && (
          <section className="solution-faq" id="faq">
            <h2>{t(page.faqTitleEn || "Frequently Asked Questions", page.faqTitleId || "Pertanyaan yang Sering Diajukan")}</h2>
            <div className="solution-faq-pills" role="tablist" aria-label={t("FAQ categories", "Kategori FAQ")}>
              {page.faqCategories.map((category) => {
                const isActive = category.key === activeFaq.key;
                return (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={isActive ? "active" : ""}
                    key={category.id ?? category.key}
                    onClick={() => { setActiveFaqCategory(category.key); setOpenFaqId(category.items[0]?.id ?? null); }}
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
                    <button type="button" aria-expanded={isOpen} onClick={() => setOpenFaqId(isOpen ? null : itemKey)}>
                      <span><b>Q:</b> {t(item.questionEn, item.questionId)}</span>
                      <i aria-hidden="true">{isOpen ? "−" : "+"}</i>
                    </button>
                    {isOpen && <div><p>{t(item.answerEn, item.answerId)}</p></div>}
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* FINAL WAVE CTA MATCHING FIGMA */}
        {!activeProduct && (
          <section className="solution-final-cta" id="contact" data-nav-theme="dark">
            <h2 style={resolveTypographyStyle(page.ctaTitleFontId || "2xl", typographyPresets)}>
              {t(page.ctaTitleEn || "Your city,", page.ctaTitleId || "Kota Anda,")}<br />
              <em>{t(page.ctaEmphasisEn || "our stage.", page.ctaEmphasisId || "panggung kami.")}</em>
            </h2>
            <p style={resolveTypographyStyle(page.ctaDescFontId || "lg", typographyPresets)}>
              {t(
                page.ctaDescriptionEn || "Tell us about your brand and campaign goals – our team will put together the best mix of OOH, DOOH, and mobile ads to reach them.",
                page.ctaDescriptionId || "Ceritakan tujuan brand dan kampanye Anda – tim kami akan menyusun kombinasi OOH, DOOH, dan iklan bergerak terbaik untuk menjangkaunya."
              )}
            </p>
            <a href={localizePath(page.ctaButtonHref || "/#contact")} className="solution-button solution-button-yellow">
              {t(page.ctaButtonLabelEn || "Request a Proposal >", page.ctaButtonLabelId || "Minta Proposal >")}
            </a>
          </section>
        )}
      </main>

      <SiteFooter solutionLinks={solutionLinks} />
    </div>
  );
}
