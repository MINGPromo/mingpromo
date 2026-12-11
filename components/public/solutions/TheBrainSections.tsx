"use client";

import React from "react";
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
            {DATA_PILLARS.map((pillar) => (
              <article className="brain-pillar-card" key={pillar.titleEn}>
                <div className="brain-pillar-media">
                  <Image
                    src={pillar.image}
                    alt={t(pillar.titleEn, pillar.titleId)}
                    fill
                    sizes="(max-width: 860px) 100vw, 33vw"
                  />
                </div>
                <div className="brain-pillar-caption">
                  <h3>{t(pillar.titleEn, pillar.titleId)}</h3>
                  <p className="brain-pillar-sub">{t(pillar.subEn, pillar.subId)}</p>
                  <p className="brain-pillar-tech">{t(pillar.techEn, pillar.techId)}</p>
                </div>
              </article>
            ))}
          </div>

          {/* Flowchart Connectors Merging From 3 Pillars Into Center */}
          <div className="brain-flow-connectors" aria-hidden="true">
            <div className="brain-flow-branch-row">
              <span className="brain-flow-drop" />
              <span className="brain-flow-drop" />
              <span className="brain-flow-drop" />
            </div>
            <div className="brain-flow-horizontal" />
            <div className="brain-flow-stem">
              <span className="brain-flow-arrowhead" />
            </div>
          </div>

          {/* Box 1: Audience & Campaign Intelligence */}
          <div className="brain-flow-box is-outline">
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
          <div className="brain-flow-mid-arrow" aria-hidden="true">
            <span className="brain-flow-mid-line" />
            <span className="brain-flow-arrowhead" />
          </div>

          {/* Box 2: Actionable Business Insights */}
          <div className="brain-flow-box is-solid">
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
