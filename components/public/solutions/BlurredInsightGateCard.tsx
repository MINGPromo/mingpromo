"use client";

import Link from "next/link";
import { Lock } from "lucide-react";
import { useLanguage } from "@/components/public/LanguageContext";

export interface BlurredInsightGateCardProps {
  metric1Value?: string;
  metric1Label?: string;
  metric2Value?: string;
  metric2Label?: string;
  metric3Value?: string;
  metric3Label?: string;
  lockTitle?: string;
  lockDescription?: string;
  ctaLabel?: string;
  ctaHref?: string;
}

export function BlurredInsightGateCard({
  metric1Value = "1,24M",
  metric1Label,
  metric2Value = "426K",
  metric2Label,
  metric3Value = "426K",
  metric3Label,
  lockTitle,
  lockDescription,
  ctaLabel,
  ctaHref = "/contact",
}: BlurredInsightGateCardProps) {
  const { t, localizePath } = useLanguage();

  return (
    <div className="cs-outcomes-card">
      <div className="cs-outcomes-blur-layer" aria-hidden="true">
        <div className="cs-metrics-row">
          <div className="cs-metric-box">
            <strong>{metric1Value}</strong>
            <span>{metric1Label || t("Estimated Impressions", "Estimasi Impresi")}</span>
          </div>
          <div className="cs-metric-box">
            <strong>{metric2Value}</strong>
            <span>{metric2Label || t("Unique Reach", "Jangkauan Unik")}</span>
          </div>
          <div className="cs-metric-box">
            <strong>{metric3Value}</strong>
            <span>{metric3Label || t("Route Touchpoints", "Titik Temu Rute")}</span>
          </div>
        </div>

        <div className="cs-chart-mock-row">
          <div className="cs-chart-mock-block cs-chart-mock-line">
            <div className="cs-chart-mock-header">
              <span className="cs-chart-mock-title" />
              <span className="cs-chart-mock-pill" />
            </div>
            <svg viewBox="0 0 420 140" fill="none" className="cs-chart-svg" preserveAspectRatio="none">
              <defs>
                <linearGradient id="csLineGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00b2be" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#00b2be" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <line x1="0" y1="30" x2="420" y2="30" stroke="#e2e8f0" strokeWidth="1" />
              <line x1="0" y1="70" x2="420" y2="70" stroke="#e2e8f0" strokeWidth="1" />
              <line x1="0" y1="110" x2="420" y2="110" stroke="#e2e8f0" strokeWidth="1" />
              <path
                d="M 10 105 C 75 95, 110 72, 160 66 C 215 60, 260 42, 315 36 C 355 32, 388 22, 410 18 L 410 130 L 10 130 Z"
                fill="url(#csLineGrad)"
              />
              <path
                d="M 10 105 C 75 95, 110 72, 160 66 C 215 60, 260 42, 315 36 C 355 32, 388 22, 410 18"
                stroke="#00b2be"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <circle cx="10" cy="105" r="5" fill="#00b2be" />
              <circle cx="115" cy="76" r="5" fill="#00b2be" />
              <circle cx="220" cy="58" r="5" fill="#00b2be" />
              <circle cx="315" cy="36" r="5" fill="#00b2be" />
              <circle cx="410" cy="18" r="5" fill="#00b2be" />
            </svg>
          </div>

          <div className="cs-chart-mock-block cs-chart-mock-bars">
            <div className="cs-chart-mock-header">
              <span className="cs-chart-mock-title" />
              <span className="cs-chart-mock-pill" />
            </div>
            <div className="cs-bar-list">
              <div className="cs-bar-row">
                <span className="cs-bar-label" />
                <div className="cs-bar-track">
                  <div className="cs-bar-fill" style={{ width: "86%" }} />
                </div>
              </div>
              <div className="cs-bar-row">
                <span className="cs-bar-label" />
                <div className="cs-bar-track">
                  <div className="cs-bar-fill" style={{ width: "68%" }} />
                </div>
              </div>
              <div className="cs-bar-row">
                <span className="cs-bar-label" />
                <div className="cs-bar-track">
                  <div className="cs-bar-fill" style={{ width: "54%" }} />
                </div>
              </div>
              <div className="cs-bar-row">
                <span className="cs-bar-label" />
                <div className="cs-bar-track">
                  <div className="cs-bar-fill" style={{ width: "38%" }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="cs-outcomes-gate">
        <div className="cs-lock-badge">
          <Lock className="w-5 h-5" />
        </div>
        <h3>
          {lockTitle ||
            t("Want to see complete insight?", "Ingin melihat insight lengkapnya?")}
        </h3>
        <p>
          {lockDescription ||
            t(
              "Discuss with our team to explore available campaign data, audience insights, and how a similar strategy can work for your brand.",
              "Diskusikan dengan tim kami untuk mengeksplorasi data kampanye, insight audiens, dan strategi serupa untuk brand Anda."
            )}
        </p>
        <Link href={localizePath(ctaHref)} className="cs-btn-gate">
          {ctaLabel || t("Request Campaign Insight", "Minta Insight Kampanye")}
        </Link>
      </div>
    </div>
  );
}
