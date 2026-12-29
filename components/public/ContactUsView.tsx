"use client";

import { useMemo, useState, useTransition } from "react";
import Image from "next/image";
import "@/styles/pages/contact-page.css";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import { useLanguage } from "@/components/public/LanguageContext";
import { submitContactInquiry } from "@/app/actions/contact";
import { trackAnalyticsEvent } from "@/lib/analytics-client";
import {
  parseContactHighlights,
  parseContactSteps,
  type ContactPageConfigInput,
} from "@/lib/contact-defaults";
import type { SolutionNavLink } from "@/lib/solution-types";
import { resolveTypographyStyle, type TypographyPresetItem } from "@/lib/typography-defaults";

export interface ContactSolutionOption {
  id: string;
  slug: string;
  badgeText: string;
}

interface ContactUsViewProps {
  config: ContactPageConfigInput;
  solutions: ContactSolutionOption[];
  solutionLinks: SolutionNavLink[];
  typographyPresets?: TypographyPresetItem[];
  forcedLang?: "en" | "id";
  hideChrome?: boolean;
}

export function ContactUsView({
  config,
  solutions,
  solutionLinks,
  typographyPresets = [],
  forcedLang,
  hideChrome = false,
}: ContactUsViewProps) {
  const { t: contextT } = useLanguage();
  const t = (en: string, id: string) => {
    if (forcedLang) return forcedLang === "id" && id ? id : en;
    return contextT(en, id);
  };

  const steps = useMemo(() => parseContactSteps(config.stepsJson), [config.stepsJson]);
  const highlights = useMemo(
    () => parseContactHighlights(config.highlightsJson),
    [config.highlightsJson]
  );
  const areas = useMemo(
    () =>
      (config.areaOptions || "JAKARTA, BANDUNG, SURABAYA")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    [config.areaOptions]
  );

  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [company, setCompany] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [preferredArea, setPreferredArea] = useState(areas[0] || "JAKARTA");
  const [campaignNeeds, setCampaignNeeds] = useState("");
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );
  const [isPending, startTransition] = useTransition();

  const toggleInterest = (label: string) => {
    setInterests((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (hideChrome) return;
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

      trackAnalyticsEvent({
        eventType: "lead_submit",
        entitySlug: preferredArea || "contact",
        metadata: {
          interests,
          preferredArea,
        },
      });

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

  return (
    <div className="contact-page-root">
      {!hideChrome && <SiteHeader solutionLinks={solutionLinks} />}

      <main>
        {/* SECTION 1: HERO BANNER WITH YELLOW RIBBON */}
        <section
          className="contact-hero"
          data-nav-theme="dark"
        >
          <Image
            src={config.heroImage || "/assets/media/eco-the-roadside.webp"}
            alt={t(config.heroTitleEn || "Contact MING Promotion", config.heroTitleId || "Hubungi MING Promotion")}
            fill
            priority
            sizes="100vw"
            style={{ objectFit: "cover", objectPosition: "center", zIndex: 0, pointerEvents: "none" }}
          />
          <div className="contact-hero-overlay" aria-hidden="true" />
          <div className="contact-hero-inner">
            <div className="contact-hero-title-wrap">
              <h1 className="contact-hero-title-line1" style={resolveTypographyStyle("3xl", typographyPresets)}>
                {t(config.heroTitleEn, config.heroTitleId)}
              </h1>
            </div>
            <div className="contact-hero-ribbon">
              <span style={resolveTypographyStyle("3xl", typographyPresets)}>{t(config.heroEmphasisEn, config.heroEmphasisId)}</span>
            </div>
            <div className="contact-hero-copy">
              <p style={resolveTypographyStyle("lg", typographyPresets)}>{t(config.heroDescriptionEn, config.heroDescriptionId)}</p>
              <a href="#contact-form" className="contact-hero-btn">
                {t(config.heroCtaLabelEn, config.heroCtaLabelId)}
              </a>
            </div>
          </div>
        </section>

        {/* SECTION 2: LET'S CONNECT + INQUIRY FORM CARD */}
        <section className="contact-main-section" id="contact-form">
          <div>
            <p className="contact-eyebrow" style={resolveTypographyStyle("xs", typographyPresets)}>
              {t(config.connectEyebrowEn, config.connectEyebrowId)}
            </p>
            <h2 className="contact-connect-heading" style={resolveTypographyStyle("2xl", typographyPresets)}>
              {t(config.connectTitleEn, config.connectTitleId)}{" "}
              <em>{t(config.connectEmphasisEn, config.connectEmphasisId)}</em>
            </h2>
            <p className="contact-connect-desc" style={resolveTypographyStyle("lg", typographyPresets)}>
              {t(config.connectDescEn, config.connectDescId)}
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
            <h2 className="contact-form-title" style={resolveTypographyStyle("xl", typographyPresets)}>{t(config.formTitleEn, config.formTitleId)}</h2>

            {statusMsg && (
              <div className={`contact-status-banner ${statusMsg.type}`}>{statusMsg.text}</div>
            )}

            <form onSubmit={handleSubmit} className="contact-form-grid">
              <div className="contact-field">
                <label htmlFor="contact-email">EMAIL*</label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="contact-input"
                />
              </div>

              <div className="contact-field">
                <label htmlFor="contact-name">{t("NAME*", "NAMA*")}</label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t("your name", "nama anda")}
                  className="contact-input"
                />
              </div>

              <div className="contact-field">
                <label htmlFor="contact-wa">{t("WHATSAPP NUMBER*", "NOMOR WHATSAPP*")}</label>
                <input
                  id="contact-wa"
                  type="tel"
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="+62 8xx xxxx xxxx"
                  className="contact-input"
                />
              </div>

              <div className="contact-field">
                <label htmlFor="contact-company">{t("COMPANY*", "PERUSAHAAN*")}</label>
                <input
                  id="contact-company"
                  type="text"
                  required
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder={t("your company", "nama perusahaan")}
                  className="contact-input"
                />
              </div>

              <div className="contact-field contact-field-full">
                <span className="contact-field-label">
                  {t("WHAT ARE YOU INTERESTED IN?*", "APA YANG ANDA MINATI?*")}
                </span>
                <div className="contact-interest-pills">
                  {solutions.map((sol) => {
                    const active = interests.includes(sol.badgeText);
                    return (
                      <button
                        type="button"
                        key={sol.id}
                        onClick={() => toggleInterest(sol.badgeText)}
                        className={`contact-interest-pill ${active ? "active" : ""}`}
                      >
                        {sol.badgeText}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="contact-field contact-field-full">
                <label htmlFor="contact-area">{t("PREFERRED AREA", "AREA PILIHAN")}</label>
                <select
                  id="contact-area"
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
                <label htmlFor="contact-needs">{t("CAMPAIGN NEEDS*", "KEBUTUHAN KAMPANYE*")}</label>
                <textarea
                  id="contact-needs"
                  required
                  value={campaignNeeds}
                  onChange={(e) => setCampaignNeeds(e.target.value)}
                  placeholder={t(
                    "Short Brief is more than enough....",
                    "Brief singkat sudah cukup...."
                  )}
                  className="contact-textarea"
                />
              </div>

              <div className="contact-field contact-field-full">
                <button type="submit" disabled={isPending} className="contact-submit-btn">
                  <span>
                    {isPending
                      ? t("Sending...", "Mengirim...")
                      : t(config.submitLabelEn, config.submitLabelId)}
                  </span>
                  <svg
                    className="contact-submit-arrow"
                    width="42"
                    height="14"
                    viewBox="0 0 42 14"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M1 7H40M34 1.5L40 7L34 12.5"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* SECTION 3: 3-COLUMN BOTTOM HIGHLIGHTS */}
        <section className="contact-highlights-section">
          <div className="contact-highlights-grid">
            {highlights.map((item, idx) => (
              <div className="contact-highlight-item" key={idx}>
                <h3>{t(item.titleEn, item.titleId)}</h3>
                <p>{t(item.descEn, item.descId)}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {!hideChrome && <SiteFooter solutionLinks={solutionLinks} />}
    </div>
  );
}
