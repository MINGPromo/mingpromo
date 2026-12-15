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

const SPARKLINES = [
  "M 2 20 L 14 16 L 26 18 L 38 11 L 50 13 L 62 6 L 74 4",
  "M 2 18 L 14 14 L 26 15 L 38 9 L 50 10 L 62 7 L 74 3",
  "M 2 16 L 14 18 L 26 12 L 38 14 L 50 8 L 62 9 L 74 5",
  "M 2 21 L 14 17 L 26 13 L 38 15 L 50 9 L 62 6 L 74 4",
  "M 2 17 L 14 13 L 26 14 L 38 8 L 50 10 L 62 5 L 74 3",
];

const HEATMAP_LEVELS = [
  [0.2, 0.45, 0.75, 0.9, 0.65, 0.35, 0.25],
  [0.3, 0.6, 0.85, 0.95, 0.8, 0.5, 0.3],
  [0.25, 0.55, 0.9, 0.88, 0.7, 0.4, 0.2],
  [0.4, 0.75, 0.95, 0.92, 0.85, 0.6, 0.45],
  [0.35, 0.5, 0.7, 0.8, 0.65, 0.55, 0.35],
];

const TABLE_ROWS = [
  { zone: "Sudirman CBD · LED 01", imp: "412.8K", reach: "168.4K", peak: "17:00–19:00", score: "96" },
  { zone: "SCBD Corridor · Digital", imp: "328.5K", reach: "124.2K", peak: "12:00–14:00", score: "92" },
  { zone: "Gatot Subroto · JPO", imp: "284.1K", reach: "98.7K", peak: "16:30–18:30", score: "89" },
  { zone: "Kemang Raya · Mobile", imp: "214.6K", reach: "84.9K", peak: "18:00–21:00", score: "87" },
];

export function BlurredInsightGateCard({
  metric1Value = "1,24M",
  metric1Label,
  metric2Value = "426K",
  metric2Label,
  metric3Value = "3.4x",
  metric3Label,
  lockTitle,
  lockDescription,
  ctaLabel,
  ctaHref = "/contact",
}: BlurredInsightGateCardProps) {
  const { t, localizePath } = useLanguage();

  const kpis = [
    {
      value: metric1Value,
      label: metric1Label || t("Estimated Impressions", "Estimasi Impresi"),
      delta: "+18.4%",
      spark: SPARKLINES[0],
    },
    {
      value: metric2Value,
      label: metric2Label || t("Unique Reach", "Jangkauan Unik"),
      delta: "+12.1%",
      spark: SPARKLINES[1],
    },
    {
      value: metric3Value,
      label: metric3Label || t("Avg. Frequency", "Rata-rata Frekuensi"),
      delta: "+0.6x",
      spark: SPARKLINES[2],
    },
    {
      value: "48.2s",
      label: t("Avg. Dwell Time", "Rata-rata Durasi Tatap"),
      delta: "+14.3%",
      spark: SPARKLINES[3],
    },
    {
      value: "94.6",
      label: t("Traffic Index", "Indeks Trafik"),
      delta: "Peak",
      spark: SPARKLINES[4],
    },
  ];

  return (
    <div className="cs-outcomes-card">
      <div className="cs-outcomes-blur-layer" aria-hidden="true">
        {/* Top 5-Card KPI Strip */}
        <div className="cs-metrics-row">
          {kpis.map((kpi, idx) => (
            <div className="cs-metric-box" key={idx}>
              <div className="cs-metric-top">
                <span className="cs-metric-label">{kpi.label}</span>
                <span className="cs-metric-delta">{kpi.delta}</span>
              </div>
              <div className="cs-metric-bottom">
                <strong>{kpi.value}</strong>
                <svg viewBox="0 0 76 24" fill="none" className="cs-metric-spark">
                  <path
                    d={kpi.spark}
                    stroke="#00b2be"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>
          ))}
        </div>

        {/* Middle 3-Panel Analytics Grid */}
        <div className="cs-chart-mock-row">
          {/* Panel 1: Multi-Series Traffic & Impression Trend */}
          <div className="cs-chart-mock-block cs-chart-mock-line">
            <div className="cs-chart-mock-header">
              <span className="cs-chart-mock-title">Impressions vs Reach</span>
              <div className="cs-chart-mock-legend">
                <span className="cs-legend-dot is-teal" />
                <span className="cs-legend-dot is-sky" />
                <span className="cs-chart-mock-pill" />
              </div>
            </div>
            <svg viewBox="0 0 420 135" fill="none" className="cs-chart-svg" preserveAspectRatio="none">
              <defs>
                <linearGradient id="csLineGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00b2be" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#00b2be" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <line x1="0" y1="24" x2="420" y2="24" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="4 4" />
              <line x1="0" y1="58" x2="420" y2="58" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="4 4" />
              <line x1="0" y1="92" x2="420" y2="92" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="4 4" />
              <path
                d="M 10 98 C 65 88, 105 64, 155 58 C 208 52, 255 34, 310 28 C 352 24, 386 16, 410 14 L 410 116 L 10 116 Z"
                fill="url(#csLineGrad)"
              />
              <path
                d="M 10 98 C 65 88, 105 64, 155 58 C 208 52, 255 34, 310 28 C 352 24, 386 16, 410 14"
                stroke="#00b2be"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <path
                d="M 10 108 C 70 102, 115 86, 165 82 C 218 78, 265 62, 315 54 C 355 48, 388 42, 410 38"
                stroke="#0ea5e9"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="6 4"
              />
              <circle cx="155" cy="58" r="4.5" fill="#00b2be" />
              <circle cx="310" cy="28" r="4.5" fill="#00b2be" />
              <circle cx="410" cy="14" r="5" fill="#0d9488" />
            </svg>
            <div className="cs-chart-axis-row">
              <span>06:00</span>
              <span>10:00</span>
              <span>14:00</span>
              <span>18:00</span>
              <span>22:00</span>
            </div>
          </div>

          {/* Panel 2: Audience Demographics Donut */}
          <div className="cs-chart-mock-block cs-chart-mock-donut">
            <div className="cs-chart-mock-header">
              <span className="cs-chart-mock-title">Audience Split</span>
              <span className="cs-chart-mock-pill" />
            </div>
            <div className="cs-donut-wrap">
              <svg viewBox="0 0 120 120" className="cs-donut-svg">
                <circle cx="60" cy="60" r="42" fill="none" stroke="#f1f5f9" strokeWidth="16" />
                <circle
                  cx="60"
                  cy="60"
                  r="42"
                  fill="none"
                  stroke="#00b2be"
                  strokeWidth="16"
                  strokeDasharray="111 264"
                  transform="rotate(-90 60 60)"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="42"
                  fill="none"
                  stroke="#0ea5e9"
                  strokeWidth="16"
                  strokeDasharray="74 264"
                  strokeDashoffset="-111"
                  transform="rotate(-90 60 60)"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="42"
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="16"
                  strokeDasharray="50 264"
                  strokeDashoffset="-185"
                  transform="rotate(-90 60 60)"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="42"
                  fill="none"
                  stroke="#6366f1"
                  strokeWidth="16"
                  strokeDasharray="29 264"
                  strokeDashoffset="-235"
                  transform="rotate(-90 60 60)"
                />
                <text x="60" y="64" textAnchor="middle" className="cs-donut-center">
                  68%
                </text>
              </svg>
              <div className="cs-donut-legend">
                <div><i style={{ background: "#00b2be" }} /><span>25–34 yrs</span><b>42%</b></div>
                <div><i style={{ background: "#0ea5e9" }} /><span>18–24 yrs</span><b>28%</b></div>
                <div><i style={{ background: "#f59e0b" }} /><span>35–44 yrs</span><b>19%</b></div>
                <div><i style={{ background: "#6366f1" }} /><span>45+ yrs</span><b>11%</b></div>
              </div>
            </div>
          </div>

          {/* Panel 3: Hourly Heatmap & Top Corridors */}
          <div className="cs-chart-mock-block cs-chart-mock-bars">
            <div className="cs-chart-mock-header">
              <span className="cs-chart-mock-title">Peak Heatmap</span>
              <span className="cs-chart-mock-pill" />
            </div>
            <div className="cs-heatmap-grid">
              {HEATMAP_LEVELS.flatMap((row, rIdx) =>
                row.map((val, cIdx) => (
                  <span
                    key={`${rIdx}-${cIdx}`}
                    className="cs-heatmap-cell"
                    style={{ background: `rgba(0, 178, 190, ${val})` }}
                  />
                ))
              )}
            </div>
            <div className="cs-bar-list">
              <div className="cs-bar-row">
                <span className="cs-bar-label">Sudirman</span>
                <div className="cs-bar-track">
                  <div className="cs-bar-fill" style={{ width: "88%" }} />
                </div>
              </div>
              <div className="cs-bar-row">
                <span className="cs-bar-label">SCBD</span>
                <div className="cs-bar-track">
                  <div className="cs-bar-fill" style={{ width: "72%" }} />
                </div>
              </div>
              <div className="cs-bar-row">
                <span className="cs-bar-label">Gatsu</span>
                <div className="cs-bar-track">
                  <div className="cs-bar-fill" style={{ width: "56%" }} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Granular Data Table Preview */}
        <div className="cs-data-table-mock">
          <div className="cs-table-row is-head">
            <span>Location / Zone</span>
            <span>Impressions</span>
            <span>Unique Reach</span>
            <span>Peak Window</span>
            <span>Score</span>
          </div>
          {TABLE_ROWS.map((row) => (
            <div className="cs-table-row" key={row.zone}>
              <span className="is-zone">{row.zone}</span>
              <span>{row.imp}</span>
              <span>{row.reach}</span>
              <span>{row.peak}</span>
              <span className="is-score">{row.score}</span>
            </div>
          ))}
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
