"use client";

import { useMemo, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import "@/styles/pages/our-client-page.css";
import "@/styles/pages/contact-page.css";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import { useLanguage } from "@/components/public/LanguageContext";
import {
  DEFAULT_LOGO_MARQUEE_SPEED,
  computeMarqueeDurationSec,
} from "@/lib/logo-marquee-config";
import { submitContactInquiry } from "@/app/actions/contact";
import {
  parseContactSteps,
  type ContactPageConfigInput,
} from "@/lib/contact-defaults";
import type { OurClientPageConfigInput } from "@/lib/our-client-defaults";
import type { SolutionNavLink } from "@/lib/solution-types";
import { resolveTypographyStyle, type TypographyPresetItem } from "@/lib/typography-defaults";

export interface OurClientLogoItem {
  id: string;
  name: string;
  logoUrl: string;
}

export interface OurClientTestimonialItem {
  id: string;
  quote: string;
  quoteEn?: string;
  quoteId?: string;
  author: string;
  role: string;
  company: string;
  avatarUrl?: string | null;
  rating?: number;
  client?: { id: string; name: string; logoUrl: string } | null;
}

export interface OurClientCaseStudyItem {
  id: string;
  slug: string | null;
  clientName: string;
  titleEn: string;
  titleId: string;
  descriptionEn: string;
  descriptionId: string;
  imageUrl: string;
  productSlug: string | null;
  solutionSlug: string;
}

export function OurClientView({
  config,
  clients,
  testimonials,
  caseStudies,
  contactConfig,
  solutionLinks,
  typographyPresets = [],
  marqueeSpeedPxPerSec = DEFAULT_LOGO_MARQUEE_SPEED.ourClientSpeedPxPerSec,
}: {
  config: OurClientPageConfigInput;
  clients: OurClientLogoItem[];
  testimonials: OurClientTestimonialItem[];
  caseStudies: OurClientCaseStudyItem[];
  contactConfig: ContactPageConfigInput;
  solutionLinks: SolutionNavLink[];
  typographyPresets?: TypographyPresetItem[];
  marqueeSpeedPxPerSec?: number;
}) {
  const { t, localizePath } = useLanguage();
  const [activeTestimonialIdx, setActiveTestimonialIdx] = useState(0);
  const [activeCaseIdx, setActiveCaseIdx] = useState(0);

  // Contact form state (reusing ContactUsView pattern)
  const steps = useMemo(() => parseContactSteps(contactConfig.stepsJson), [contactConfig.stepsJson]);
  const areas = useMemo(
    () =>
      (contactConfig.areaOptions || "JAKARTA, BANDUNG, SURABAYA")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    [contactConfig.areaOptions]
  );

  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [company, setCompany] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [preferredArea, setPreferredArea] = useState(areas[0] || "JAKARTA");
  const [campaignNeeds, setCampaignNeeds] = useState("");
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const toggleInterest = (label: string) => {
    setInterests((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    startTransition(async () => {
      const res = await submitContactInquiry({
        email,
        name,
        whatsapp,
        company,
        interests,
        preferredArea,
        campaignNeeds,
      });
      if (!res.success) {
        setStatusMsg({
          type: "error",
          text: t(
            res.error || "Please fill in all required fields.",
            "Harap lengkapi seluruh kolom yang wajib diisi."
          ),
        });
        return;
      }
      setStatusMsg({
        type: "success",
        text: t(
          "Thank you! Your inquiry has been received. Our team will reach out shortly.",
          "Terima kasih! Pesan Anda telah kami terima. Tim kami akan segera menghubungi Anda."
        ),
      });
      setEmail("");
      setName("");
      setWhatsapp("");
      setCompany("");
      setInterests([]);
      setCampaignNeeds("");
    });
  };

  const activeTestimonial =
    testimonials[activeTestimonialIdx] ??
    testimonials[0] ?? {
      id: "fallback",
      quote: "We move at a fast pace, so partnering with MING gave our launch unmistakable city-wide visibility.",
      quoteEn: "We move at a fast pace, so partnering with MING gave our launch unmistakable city-wide visibility.",
      quoteId: "Kami bergerak cepat, dan bermitra dengan MING memberi peluncuran kami visibilitas masif di seluruh kota.",
      author: "Victoria Wotton",
      role: "Marketing Lead",
      company: "Fementum Odio Co.",
      rating: 5,
    };

  const totalCases = caseStudies.length;
  const displayCaseCount =
    totalCases >= 9 ? 9 : totalCases >= 6 ? 6 : totalCases >= 3 ? 3 : totalCases;
  const visibleCases = caseStudies.slice(0, displayCaseCount);
  const rightCols = displayCaseCount >= 9 ? 3 : displayCaseCount >= 6 ? 2 : 1;
  const activeCase = visibleCases[activeCaseIdx] ?? visibleCases[0] ?? null;
  const activeCaseKey = activeCase ? activeCase.slug || activeCase.id : "";
  const activeCaseHref = activeCaseKey
    ? `/case-study/${encodeURIComponent(activeCaseKey)}`
    : "/our-solution";

  const starCount = Math.min(5, Math.max(1, activeTestimonial.rating ?? 5));

  return (
    <div className="our-client-page-root">
      <SiteHeader active="clients" solutionLinks={solutionLinks} />

      <main>
        {/* SECTION 1: HERO BANNER WITH YELLOW RIBBON */}
        <section
          className="oc-hero"
          data-nav-theme="dark"
        >
          <Image
            src={config.heroImage || "/assets/media/eco-the-roadside.webp"}
            alt={t(config.heroTitleEn || "MING Promotion Clients", config.heroTitleId || "Klien MING Promotion")}
            fill
            priority
            sizes="100vw"
            style={{ objectFit: "cover", objectPosition: "center", zIndex: 0, pointerEvents: "none" }}
          />
          <div className="oc-hero-overlay" aria-hidden="true" />
          <div className="oc-hero-inner">
            <div className="oc-hero-ribbon">
              <h1 style={resolveTypographyStyle("3xl", typographyPresets)}>
                {t(config.heroTitleEn, config.heroTitleId) || "OUR CLIENT."}
              </h1>
            </div>
            <div className="oc-hero-desc">
              <p style={resolveTypographyStyle("lg", typographyPresets)}>
                {t(config.heroDescriptionEn, config.heroDescriptionId)}
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 2: CLIENT LOGO WALL */}
        <section className="oc-logos-section">
          <p className="oc-logos-desc" style={resolveTypographyStyle("md", typographyPresets)}>
            {t(config.clientsDescEn, config.clientsDescId)}
          </p>

          {(() => {
            const rows =
              clients.length >= 6
                ? [
                    { items: clients.slice(0, Math.ceil(clients.length / 2)), reverse: false },
                    { items: clients.slice(Math.ceil(clients.length / 2)), reverse: true },
                  ]
                : [{ items: clients, reverse: false }];

            return (
              <div className="oc-logos-marquee" aria-label={t("Client logos", "Logo klien")}>
                {rows.map((row, rowIndex) => (
                  <div
                    key={`logo-row-${rowIndex}`}
                    className={`oc-logos-marquee-row${row.reverse ? " is-reverse" : ""}`}
                  >
                    <div
                      className="oc-logos-marquee-track"
                      style={{
                        animationDuration: `${computeMarqueeDurationSec(
                          row.items.length,
                          210,
                          row.reverse ? marqueeSpeedPxPerSec * 0.88 : marqueeSpeedPxPerSec,
                          8
                        )}s`,
                      }}
                    >
                      {[0, 1].map((dupIndex) => (
                        <div
                          key={`dup-${dupIndex}`}
                          className="oc-logos-marquee-group"
                          aria-hidden={dupIndex === 1}
                        >
                          {row.items.map((client) => (
                            <div
                              className="oc-logo-item"
                              key={`${dupIndex}-${client.id}`}
                              title={client.name}
                            >
                              <img
                                src={client.logoUrl}
                                alt={dupIndex === 1 ? "" : client.name}
                                className="oc-logo-img"
                                loading="lazy"
                              />
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}
        </section>

        {/* SECTION 3: FEATURED TESTIMONIAL SPOTLIGHT */}
        <section className="oc-testimonial-section" aria-label={t("Client Testimonials", "Testimoni Klien")}>
          <div className="oc-spotlight-wrap">
            <div className="oc-spotlight-pill">
              <span className="oc-spotlight-quote-mark" aria-hidden="true">
                &ldquo;
              </span>
              <p className="oc-spotlight-text" style={resolveTypographyStyle("xl", typographyPresets)}>
                {t(
                  activeTestimonial.quoteEn || activeTestimonial.quote,
                  activeTestimonial.quoteId || activeTestimonial.quoteEn || activeTestimonial.quote
                )}
              </p>

              <div className="oc-spotlight-author-pill">
                <div className="oc-spotlight-author-name">{activeTestimonial.author}</div>
                <div className="oc-spotlight-author-company">
                  {activeTestimonial.client?.name || activeTestimonial.company || activeTestimonial.role}
                </div>
                <div className="oc-spotlight-stars" aria-label={`${starCount} out of 5 stars`}>
                  {"★".repeat(starCount)}
                </div>
              </div>
            </div>

            <div className="oc-spotlight-avatar" aria-hidden="true">
              {activeTestimonial.avatarUrl ? (
                <img src={activeTestimonial.avatarUrl} alt={activeTestimonial.author} />
              ) : (
                <svg viewBox="0 0 180 240" fill="currentColor" preserveAspectRatio="xMidYMax meet">
                  <path d="M90 22c-22 0-37 16-37 39 0 12 4 23 11 31-16 8-34 23-41 47l-15 101h164l-15-101c-7-24-25-39-41-47 7-8 11-19 11-31 0-23-15-39-37-39z" />
                </svg>
              )}
            </div>
          </div>

          {testimonials.length > 1 && (
            <div className="oc-spotlight-dots">
              {testimonials.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Testimonial ${idx + 1}`}
                  className={`oc-spotlight-dot ${idx === activeTestimonialIdx ? "active" : ""}`}
                  onClick={() => setActiveTestimonialIdx(idx)}
                />
              ))}
            </div>
          )}
        </section>

        {/* SECTION 4: CLIENT CAMPAIGN SHOWCASE (TEAL BAND) */}
        {activeCase && (
          <section className="oc-showcase-band" aria-label={t("Client Campaign Showcase", "Portofolio Kampanye Klien")}>
            <div className="oc-showcase-inner">
              <Link href={localizePath(activeCaseHref)} className="oc-featured-card">
                <div className="oc-featured-media">
                  <Image
                    src={activeCase.imageUrl || "/assets/media/eco-the-roadside.webp"}
                    alt={t(activeCase.titleEn, activeCase.titleId)}
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                </div>
                <div className="oc-featured-body">
                  <div className="oc-featured-copy">
                    <h2 className="oc-featured-title">
                      <strong>{activeCase.clientName}</strong>{" "}
                      <span>{t(activeCase.titleEn, activeCase.titleId)}</span>
                    </h2>
                    <p className="oc-featured-desc">
                      {t(activeCase.descriptionEn, activeCase.descriptionId)}
                    </p>
                  </div>
                  <span className="oc-featured-play-btn" aria-hidden="true">
                    <ArrowRight size={18} strokeWidth={2.4} />
                  </span>
                </div>
              </Link>

              <div className={`oc-thumbs-grid cols-${rightCols}`}>
                {visibleCases.map((cs, idx) => (
                  <button
                    key={cs.id}
                    type="button"
                    onClick={() => setActiveCaseIdx(idx)}
                    className={`oc-thumb-tile ${idx === activeCaseIdx ? "active" : ""}`}
                    aria-label={t(cs.titleEn, cs.titleId)}
                    aria-pressed={idx === activeCaseIdx}
                  >
                    <Image
                      src={cs.imageUrl || "/assets/media/eco-the-roadside.webp"}
                      alt={cs.clientName}
                      fill
                      className="object-cover"
                      sizes="(max-width: 760px) 33vw, 185px"
                    />
                    <span className="oc-thumb-caption">{cs.clientName}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* SECTION 5: LET'S CONNECT + INQUIRY FORM */}
        <section className="contact-main-section" id="contact-form">
          <div>
            <p className="contact-eyebrow" style={resolveTypographyStyle("xs", typographyPresets)}>
              {t(contactConfig.connectEyebrowEn, contactConfig.connectEyebrowId)}
            </p>
            <h2 className="contact-connect-heading" style={resolveTypographyStyle("2xl", typographyPresets)}>
              {t(contactConfig.connectTitleEn, contactConfig.connectTitleId)}{" "}
              <em>{t(contactConfig.connectEmphasisEn, contactConfig.connectEmphasisId)}</em>
            </h2>
            <p className="contact-connect-desc" style={resolveTypographyStyle("lg", typographyPresets)}>
              {t(contactConfig.connectDescEn, contactConfig.connectDescId)}
            </p>

            <div className="contact-steps-list">
              {steps.map((step) => (
                <div className="contact-step-item" key={step.num}>
                  <span className="contact-step-num">{step.num}</span>
                  <div className="contact-step-body">
                    <h3 style={resolveTypographyStyle("xl", typographyPresets)}>{t(step.titleEn, step.titleId)}</h3>
                    <p style={resolveTypographyStyle("md", typographyPresets)}>{t(step.descEn, step.descId)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="contact-form-card">
            <h2 className="contact-form-title" style={resolveTypographyStyle("xl", typographyPresets)}>
              {t(contactConfig.formTitleEn, contactConfig.formTitleId)}
            </h2>

            {statusMsg && (
              <div className={`contact-status-banner ${statusMsg.type}`}>{statusMsg.text}</div>
            )}

            <form onSubmit={handleSubmit} className="contact-form-grid">
              <div className="contact-field">
                <label htmlFor="oc-email">EMAIL*</label>
                <input
                  id="oc-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="contact-input"
                />
              </div>

              <div className="contact-field">
                <label htmlFor="oc-name">{t("NAME*", "NAMA*")}</label>
                <input
                  id="oc-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t("your name", "nama anda")}
                  className="contact-input"
                />
              </div>

              <div className="contact-field">
                <label htmlFor="oc-wa">WHATSAPP NUMBER*</label>
                <input
                  id="oc-wa"
                  type="tel"
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="+62..."
                  className="contact-input"
                />
              </div>

              <div className="contact-field">
                <label htmlFor="oc-company">{t("COMPANY*", "PERUSAHAAN*")}</label>
                <input
                  id="oc-company"
                  type="text"
                  required
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder={t("your company", "perusahaan anda")}
                  className="contact-input"
                />
              </div>

              <div className="contact-field contact-field-full">
                <label>{t("WHAT ARE YOU INTERESTED IN?*", "SOLUSI YANG ANDA MINATI?*")}</label>
                <div className="contact-interest-pills">
                  {solutionLinks.map((sol) => {
                    const activeChip = interests.includes(sol.badgeText);
                    return (
                      <button
                        key={sol.slug}
                        type="button"
                        onClick={() => toggleInterest(sol.badgeText)}
                        className={`contact-interest-pill ${activeChip ? "active" : ""}`}
                      >
                        {sol.badgeText}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="contact-field contact-field-full">
                <label htmlFor="oc-area">{t("PREFERRED AREA", "AREA PILIHAN")}</label>
                <select
                  id="oc-area"
                  value={preferredArea}
                  onChange={(e) => setPreferredArea(e.target.value)}
                  className="contact-select"
                >
                  {areas.map((area) => (
                    <option key={area} value={area}>
                      {area}
                    </option>
                  ))}
                </select>
              </div>

              <div className="contact-field contact-field-full">
                <label htmlFor="oc-needs">{t("CAMPAIGN NEEDS*", "KEBUTUHAN KAMPANYE*")}</label>
                <textarea
                  id="oc-needs"
                  required
                  rows={4}
                  value={campaignNeeds}
                  onChange={(e) => setCampaignNeeds(e.target.value)}
                  placeholder={t("Short Brief is more than enough...", "Brief singkat sudah cukup...")}
                  className="contact-textarea"
                />
              </div>

              <div className="contact-field-full">
                <button type="submit" disabled={isPending} className="contact-submit-btn">
                  <span>{isPending ? t("Sending...", "Mengirim...") : t(contactConfig.submitLabelEn, contactConfig.submitLabelId)}</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </form>
          </div>
        </section>
      </main>

      <SiteFooter solutionLinks={solutionLinks} />
    </div>
  );
}
