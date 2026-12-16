"use client";

import { useState } from "react";

export function MiniSparkline({ values, color = "#00b2be" }: { values: number[]; color?: string }) {
  const safe = values.length > 1 ? values : [0, 0];
  const max = Math.max(1, ...safe);
  const w = 96;
  const h = 28;
  const step = w / Math.max(1, safe.length - 1);
  const points = safe
    .map((v, i) => `${(i * step).toFixed(1)},${(h - 3 - (v / max) * (h - 6)).toFixed(1)}`)
    .join(" ");

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="overflow-visible">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}

interface TrendPoint {
  date: string;
  visitors: number;
  pageviews: number;
  leads: number;
  mockup: number;
}

export function DualAxisTrendChart({ data }: { data: TrendPoint[] }) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [mode, setMode] = useState<"visitors" | "pageviews">("visitors");

  const safe = data.length > 0 ? data : [{ date: "-", visitors: 0, pageviews: 0, leads: 0, mockup: 0 }];
  const W = 760;
  const H = 240;
  const padL = 40;
  const padR = 36;
  const padT = 18;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const primaryVals = safe.map((d) => (mode === "visitors" ? d.visitors : d.pageviews));
  const maxPrimary = Math.max(4, ...primaryVals);
  const maxLeads = Math.max(2, ...safe.map((d) => d.leads));

  const xAt = (i: number) =>
    safe.length === 1 ? padL + plotW / 2 : padL + (i / (safe.length - 1)) * plotW;
  const yPrimary = (v: number) => padT + plotH - (v / maxPrimary) * plotH;
  const yLeads = (v: number) => padT + plotH - (v / maxLeads) * plotH;

  const primaryPath = safe
    .map((d, i) => `${i === 0 ? "M" : "L"}${xAt(i).toFixed(1)},${yPrimary(primaryVals[i]).toFixed(1)}`)
    .join(" ");
  const areaPath = `${primaryPath} L${xAt(safe.length - 1).toFixed(1)},${(padT + plotH).toFixed(1)} L${xAt(0).toFixed(1)},${(padT + plotH).toFixed(1)} Z`;

  const leadsPath = safe
    .map((d, i) => `${i === 0 ? "M" : "L"}${xAt(i).toFixed(1)},${yLeads(d.leads).toFixed(1)}`)
    .join(" ");

  const labelStep = Math.max(1, Math.ceil(safe.length / 7));
  const activePoint = hoverIdx !== null ? safe[hoverIdx] : null;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-4 text-xs text-gray-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#00b2be]" />
            {mode === "visitors" ? "Unique Visitors" : "Pageviews"}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            Leads Masuk
          </span>
        </div>
        <div className="inline-flex rounded-lg border border-white/10 bg-black/40 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setMode("visitors")}
            className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
              mode === "visitors" ? "bg-[#00b2be]/20 text-[#00b2be]" : "text-gray-400 hover:text-white"
            }`}
          >
            Visitors
          </button>
          <button
            type="button"
            onClick={() => setMode("pageviews")}
            className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
              mode === "pageviews" ? "bg-[#00b2be]/20 text-[#00b2be]" : "text-gray-400 hover:text-white"
            }`}
          >
            Pageviews
          </button>
        </div>
      </div>

      <div className="relative w-full">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-[230px] select-none">
          <defs>
            <linearGradient id="mingAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00b2be" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#00b2be" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid Lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((f) => {
            const y = padT + plotH * (1 - f);
            return (
              <g key={f}>
                <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
                <text x={padL - 8} y={y + 4} textAnchor="end" fill="#64748b" fontSize="10">
                  {Math.round(maxPrimary * f)}
                </text>
                <text x={W - padR + 8} y={y + 4} textAnchor="start" fill="#a16207" fontSize="10">
                  {Math.round(maxLeads * f)}
                </text>
              </g>
            );
          })}

          {/* Primary Area & Line */}
          <path d={areaPath} fill="url(#mingAreaGrad)" />
          <path d={primaryPath} fill="none" stroke="#00b2be" strokeWidth="2.4" strokeLinejoin="round" />

          {/* Leads Line */}
          <path d={leadsPath} fill="none" stroke="#fbbf24" strokeWidth="2.2" strokeLinejoin="round" />

          {/* X-axis Date Labels */}
          {safe.map((d, i) =>
            i % labelStep === 0 || i === safe.length - 1 ? (
              <text key={d.date} x={xAt(i)} y={H - 6} textAnchor="middle" fill="#64748b" fontSize="10">
                {d.date.slice(5)}
              </text>
            ) : null
          )}

          {/* Hover Vertical Indicator + Dots */}
          {hoverIdx !== null && (
            <g>
              <line
                x1={xAt(hoverIdx)}
                y1={padT}
                x2={xAt(hoverIdx)}
                y2={padT + plotH}
                stroke="rgba(255,255,255,0.22)"
                strokeDasharray="3 3"
              />
              <circle cx={xAt(hoverIdx)} cy={yPrimary(primaryVals[hoverIdx])} r="4.5" fill="#00b2be" stroke="#09090b" strokeWidth="2" />
              <circle cx={xAt(hoverIdx)} cy={yLeads(safe[hoverIdx].leads)} r="4.5" fill="#fbbf24" stroke="#09090b" strokeWidth="2" />
            </g>
          )}

          {/* Invisible Interactive Hover Columns */}
          {safe.map((d, i) => {
            const colW = plotW / Math.max(1, safe.length);
            return (
              <rect
                key={d.date}
                x={Math.max(padL, xAt(i) - colW / 2)}
                y={padT}
                width={colW}
                height={plotH}
                fill="transparent"
                onMouseEnter={() => setHoverIdx(i)}
                onMouseLeave={() => setHoverIdx(null)}
              />
            );
          })}
        </svg>

        {activePoint && (
          <div className="pointer-events-none absolute top-2 right-12 rounded-xl border border-white/15 bg-zinc-950/95 px-3 py-2 text-xs shadow-xl backdrop-blur">
            <div className="font-semibold text-white mb-1">{activePoint.date}</div>
            <div className="flex items-center justify-between gap-4 text-gray-300">
              <span>Visitors:</span>
              <span className="font-bold text-[#00b2be]">{activePoint.visitors}</span>
            </div>
            <div className="flex items-center justify-between gap-4 text-gray-300">
              <span>Pageviews:</span>
              <span className="font-semibold text-white">{activePoint.pageviews}</span>
            </div>
            <div className="flex items-center justify-between gap-4 text-gray-300">
              <span>Leads:</span>
              <span className="font-bold text-amber-400">{activePoint.leads}</span>
            </div>
            <div className="flex items-center justify-between gap-4 text-gray-300">
              <span>Mockup:</span>
              <span className="font-semibold text-purple-400">{activePoint.mockup}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function DonutChart({
  items,
  centerLabel,
  centerValue,
}: {
  items: Array<{ label: string; value: number; pct: number; color: string }>;
  centerLabel: string;
  centerValue: string | number;
}) {
  const radius = 52;
  const stroke = 14;
  const circumference = 2 * Math.PI * radius;
  const total = items.reduce((s, i) => s + i.value, 0);

  let cumulative = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative h-36 w-36 flex-shrink-0">
        <svg viewBox="0 0 132 132" className="h-full w-full -rotate-90">
          <circle cx="66" cy="66" r={radius} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={stroke} />
          {total > 0 &&
            items.map((item) => {
              const frac = item.value / total;
              const dash = frac * circumference;
              const offset = -cumulative * circumference;
              cumulative += frac;
              if (item.value <= 0) return null;
              return (
                <circle
                  key={item.label}
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="none"
                  stroke={item.color}
                  strokeWidth={stroke}
                  strokeDasharray={`${dash} ${circumference - dash}`}
                  strokeDashoffset={offset}
                  strokeLinecap="butt"
                />
              );
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-xl font-bold text-white">{centerValue}</span>
          <span className="text-[10px] uppercase tracking-wider text-gray-400">{centerLabel}</span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2">
        {items.map((item) => (
          <div key={item.label} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span className="h-2.5 w-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
              <span className="text-gray-300 capitalize truncate">{item.label}</span>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="font-semibold text-white">{item.value}</span>
              <span className="w-10 text-right text-gray-500">{item.pct}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
