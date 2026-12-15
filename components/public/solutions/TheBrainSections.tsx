"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ArrowRight, RefreshCw } from "lucide-react";
import { useLanguage } from "@/components/public/LanguageContext";
import { BlurredInsightGateCard } from "@/components/public/solutions/BlurredInsightGateCard";

const WORKFLOW_STEPS = [
  {
    phaseEn: "BEFORE CAMPAIGN",
    phaseId: "SEBELUM KAMPANYE",
    titleEn: "Intelligence",
    titleId: "Intelijen",
    descEn: "Understand The Market, Audience & Opportunities.",
    descId: "Memahami Pasar, Audiens & Peluang.",
  },
  {
    phaseEn: "PLANNING STAGE",
    phaseId: "TAHAP PERENCANAAN",
    titleEn: "Strategy",
    titleId: "Strategi",
    descEn: "Identify The Right Audience, Media & Locations.",
    descId: "Menentukan Audiens, Media & Lokasi Terbaik.",
  },
  {
    phaseEn: "DURING CAMPAIGN",
    phaseId: "SELAMA KAMPANYE",
    titleEn: "Monitoring",
    titleId: "Pemantauan",
    descEn: "Track Campaign Delivery & Media Performance.",
    descId: "Melacak Tayangan & Performa Media.",
  },
  {
    phaseEn: "POST CAMPAIGN",
    phaseId: "PASCA KAMPANYE",
    titleEn: "Measurement",
    titleId: "Pengukuran",
    descEn: "Evaluate Results & Uncover Actionable Insights.",
    descId: "Evaluasi Hasil & Temukan Insight Bernilai.",
  },
] as const;

const DATA_PILLARS = [
  {
    titleEn: "ROADSIDE",
    titleId: "ROADSIDE",
    subEn: "MOBILITY DATA",
    subId: "DATA MOBILITAS",
    techEn: "MAID & GEOFENCING",
    techId: "MAID & GEOFENCING",
    image: "/assets/media/eco-the-roadside.webp",
  },
  {
    titleEn: "MOBILE",
    titleId: "MOBILE",
    subEn: "VISUAL DETECTION",
    subId: "DETEKSI VISUAL",
    techEn: "COMPUTER VISION",
    techId: "COMPUTER VISION",
    image: "/assets/media/eco-the-movement.webp",
  },
  {
    titleEn: "INDOOR",
    titleId: "INDOOR",
    subEn: "SENSOR TECHNOLOGY",
    subId: "TEKNOLOGI SENSOR",
    techEn: "WI-FI SENSOR & DEMOGRAPHIC AI",
    techId: "SENSOR WI-FI & AI DEMOGRAFI",
    image: "/assets/media/eco-the-inside.webp",
  },
] as const;

export function TheBrainSections() {
  const { t } = useLanguage();
  const [activePillar, setActivePillar] = useState<number | null>(null);

  const handlePillarToggle = (index: number) => {
    setActivePillar((prev) => (prev === index ? null : index));
  };

  return (
    <>
      {/* SECTION 2: HOW THE BRAIN WORKS */}
      <section className="brain-works-section" id="products" data-nav-theme="dark">
        <div className="brain-works-inner">
          <h2 className="brain-works-heading">
            {t("HOW THE BRAIN WORKS", "CARA KERJA THE BRAIN")}
          </h2>

          <div className="brain-works-card">
            {WORKFLOW_STEPS.map((step, index) => (
              <React.Fragment key={step.phaseEn}>
                <div className="brain-works-step">
                  <span className="brain-works-phase">{t(step.phaseEn, step.phaseId)}</span>
                  <h3 className="brain-works-title">{t(step.titleEn, step.titleId)}</h3>
                  <p className="brain-works-desc">{t(step.descEn, step.descId)}</p>
                </div>
                {index < WORKFLOW_STEPS.length - 1 && (
                  <span className="brain-works-arrow" aria-hidden="true">
                    <ArrowRight size={20} strokeWidth={2.2} />
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>

          <div className="brain-works-loop">
            <RefreshCw size={64} strokeWidth={2.2} aria-hidden="true" />
            <span>
              {t("Continuous Learning & Optimization", "Pembelajaran & Optimasi Berkelanjutan")}
            </span>
          </div>
        </div>
      </section>

      {/* SECTION 3: 3-CHANNEL DATA ECOSYSTEM & FLOWCHART */}
      <section className="brain-ecosystem-section">
        <div className="brain-ecosystem-inner">
          <div className="brain-pillars-grid">
            {DATA_PILLARS.map((pillar, index) => {
              const isActive = activePillar === index;
              const isDimmed = activePillar !== null && activePillar !== index;
              return (
                <article
                  className={`brain-pillar-card${isActive ? " is-active" : ""}${isDimmed ? " is-dimmed" : ""}`}
                  key={pillar.titleEn}
                  tabIndex={0}
                  role="button"
                  aria-pressed={isActive}
                  onMouseEnter={() => setActivePillar(index)}
                  onMouseLeave={() => setActivePillar(null)}
                  onClick={() => handlePillarToggle(index)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      handlePillarToggle(index);
                    }
                  }}
                >
                  <div className="brain-pillar-media">
                    <Image
                      src={pillar.image}
                      alt={t(pillar.titleEn, pillar.titleId)}
                      fill
                      sizes="(max-width: 900px) 100vw, 33vw"
                    />
                  </div>
                  <div className="brain-pillar-caption">
                    <h3>{t(pillar.titleEn, pillar.titleId)}</h3>
                    <p className="brain-pillar-sub">{t(pillar.subEn, pillar.subId)}</p>
                    <p className="brain-pillar-tech">{t(pillar.techEn, pillar.techId)}</p>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Flowchart Connectors Merging From 3 Pillars Into Center */}
          <div
            className={`brain-flow-connectors${activePillar !== null ? ` has-active active-${activePillar}` : ""}`}
            aria-hidden="true"
          >
            {/* Desktop / Tablet 3-to-1 SVG */}
            <div className="brain-flow-desktop">
              <svg
                className="brain-flow-svg"
                viewBox="0 0 1200 92"
                preserveAspectRatio="none"
              >
                {[
                  "M 190 0 V 32 Q 190 44 202 44 H 588 Q 600 44 600 56 V 86",
                  "M 600 0 V 86",
                  "M 1010 0 V 32 Q 1010 44 998 44 H 612 Q 600 44 600 56 V 86",
                ].map((d, index) => {
                  const isPathActive = activePillar === index;
                  return (
                    <g
                      key={index}
                      className={`brain-flow-branch${isPathActive ? " is-active" : ""}`}
                    >
                      <path
                        d={d}
                        className="brain-flow-base"
                        vectorEffect="non-scaling-stroke"
                      />
                      <path
                        d={d}
                        pathLength={100}
                        className="brain-flow-pulse"
                        vectorEffect="non-scaling-stroke"
                      />
                    </g>
                  );
                })}
              </svg>
              <svg
                className="brain-flow-arrowhead-svg"
                width="16"
                height="10"
                viewBox="0 0 16 10"
              >
                <path d="M 2 2 L 8 8 L 14 2" />
              </svg>
            </div>

            {/* Mobile 3-to-1 Converging SVG */}
            <div className="brain-flow-mobile">
              <svg
                className="brain-flow-mobile-svg"
                width="180"
                height="68"
                viewBox="0 0 180 68"
              >
                {[
                  "M 30 0 V 20 Q 30 30 40 30 H 80 Q 90 30 90 40 V 62",
                  "M 90 0 V 62",
                  "M 150 0 V 20 Q 150 30 140 30 H 100 Q 90 30 90 40 V 62",
                ].map((d, index) => {
                  const isPathActive = activePillar === index;
                  return (
                    <g
                      key={index}
                      className={`brain-flow-branch${isPathActive ? " is-active" : ""}`}
                    >
                      <path d={d} className="brain-flow-base" />
                      <path
                        d={d}
                        pathLength={100}
                        className="brain-flow-pulse"
                      />
                    </g>
                  );
                })}
                <path className="brain-flow-arrowhead-path" d="M 84 57 L 90 63 L 96 57" />
              </svg>
            </div>
          </div>

          {/* Box 1: Audience & Campaign Intelligence */}
          <div className={`brain-flow-box is-outline${activePillar !== null ? " is-highlighted" : ""}`}>
            <h3>
              {t(
                "Audience & Campaign Intelligence",
                "Intelijen Audiens & Kampanye"
              )}
            </h3>
            <p>
              {t(
                "Impressions · Reach · Frequency · Demographics · Behavior",
                "Impresi · Jangkauan · Frekuensi · Demografi · Perilaku"
              )}
            </p>
          </div>

          {/* Arrow Between Box 1 & Box 2 */}
          <div
            className={`brain-flow-mid-arrow${activePillar !== null ? " is-active" : ""}`}
            aria-hidden="true"
          >
            <svg width="24" height="44" viewBox="0 0 24 44">
              <path d="M 12 0 V 38" className="brain-flow-base" />
              <path d="M 12 0 V 38" pathLength={100} className="brain-flow-pulse" />
              <path d="M 6 33 L 12 39 L 18 33" className="brain-flow-arrowhead-path" />
            </svg>
          </div>

          {/* Box 2: Actionable Business Insights */}
          <div className={`brain-flow-box is-solid${activePillar !== null ? " is-highlighted" : ""}`}>
            <h3>
              {t("Actionable Business Insights", "Insight Bisnis yang Dapat Ditindaklanjuti")}
            </h3>
            <p>
              {t(
                "Smarter Planning · Campaign Evaluation · Future Optimization",
                "Perencanaan Lebih Cerdas · Evaluasi Kampanye · Optimasi Masa Depan"
              )}
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 4: GATED BLURRED INSIGHT PREVIEW */}
      <section className="brain-outcomes-section">
        <div className="brain-outcomes-inner">
          <BlurredInsightGateCard ctaHref="/contact" />
        </div>
      </section>
    </>
  );
}
