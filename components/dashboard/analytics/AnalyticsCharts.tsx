"use client";

import { useEffect, useRef, useState } from "react";

export function MiniSparkline({ values, color = "#00b2be" }: { values: number[]; color?: string }) {
  const safe = values.length > 1 ? values : [0, 0];
  const max = Math.max(1, ...safe);
  const w = 92;
  const h = 28;
  const step = w / Math.max(1, safe.length - 1);
  const coords = safe.map((v, i) => ({
    x: Number((i * step).toFixed(1)),
    y: Number((h - 3 - (v / max) * (h - 7)).toFixed(1)),
  }));
  const linePoints = coords.map((p) => `${p.x},${p.y}`).join(" ");
  const areaPath = `M${coords[0].x},${h - 2} ${coords.map((p) => `L${p.x},${p.y}`).join(" ")} L${coords[coords.length - 1].x},${h - 2} Z`;
  const gradId = `sp-${color.replace(/[^a-z0-9]/gi, "")}`;

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="overflow-visible flex-shrink-0">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0.0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradId})`} />
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={linePoints}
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

function buildNiceTicks(rawMax: number, steps = 4): { max: number; ticks: number[] } {
  if (rawMax <= 0) return { max: steps, ticks: [0, 1, 2, 3, 4] };
  const rawStep = rawMax / steps;
  const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const norm = rawStep / mag;
  const niceNorm = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10;
  const step = Math.max(1, niceNorm * mag);
  const max = step * steps;
  const ticks = Array.from({ length: steps + 1 }, (_, i) => i * step);
  return { max, ticks };
}

export function DualAxisTrendChart({ data }: { data: TrendPoint[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [chartWidth, setChartWidth] = useState<number>(720);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [mode, setMode] = useState<"visitors" | "pageviews">("visitors");

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const w = Math.floor(el.getBoundingClientRect().width);
      if (w > 120) setChartWidth(w);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const safe =
    data.length > 0
      ? data
      : [{ date: "-", visitors: 0, pageviews: 0, leads: 0, mockup: 0 }];

  const W = chartWidth;
  const H = 248;
  const padL = 42;
  const padR = 38;
  const padT = 16;
  const padB = 30;
  const plotW = Math.max(80, W - padL - padR);
  const plotH = H - padT - padB;

  const primaryVals = safe.map((d) => (mode === "visitors" ? d.visitors : d.pageviews));
  const leadVals = safe.map((d) => d.leads);

  const primaryScale = buildNiceTicks(Math.max(0, ...primaryVals), 4);
  const leadsScale = buildNiceTicks(Math.max(0, ...leadVals), 4);

  const xAt = (i: number) =>
    safe.length === 1 ? padL + plotW / 2 : padL + (i / (safe.length - 1)) * plotW;
  const yPrimary = (v: number) => padT + plotH - (v / primaryScale.max) * plotH;
  const yLeads = (v: number) => padT + plotH - (v / leadsScale.max) * plotH;

  const primaryPath = safe
    .map((_, i) => `${i === 0 ? "M" : "L"}${xAt(i).toFixed(1)},${yPrimary(primaryVals[i]).toFixed(1)}`)
    .join(" ");
  const areaPath = `${primaryPath} L${xAt(safe.length - 1).toFixed(1)},${(padT + plotH).toFixed(1)} L${xAt(0).toFixed(1)},${(padT + plotH).toFixed(1)} Z`;

  const leadsPath = safe
    .map((d, i) => `${i === 0 ? "M" : "L"}${xAt(i).toFixed(1)},${yLeads(d.leads).toFixed(1)}`)
    .join(" ");

  // Compute non-overlapping X-axis label indices
  const maxLabels = Math.max(4, Math.min(8, Math.floor(plotW / 86)));
  const labelStep = Math.max(1, Math.ceil((safe.length - 1) / Math.max(1, maxLabels - 1)));
  const labelIndices: number[] = [];
  for (let i = 0; i < safe.length; i += labelStep) {
    labelIndices.push(i);
  }
  const lastIdx = safe.length - 1;
  if (labelIndices[labelIndices.length - 1] !== lastIdx) {
    // Avoid overlapping with the penultimate label
    if (labelIndices.length > 1 && xAt(lastIdx) - xAt(labelIndices[labelIndices.length - 1]) < 46) {
      labelIndices[labelIndices.length - 1] = lastIdx;
    } else {
      labelIndices.push(lastIdx);
    }
  }

  const formatAxisDate = (dateStr: string) => {
    if (dateStr.length === 7) return dateStr; // YYYY-MM (12M view)
    return dateStr.slice(5); // MM-DD
  };

  const activePoint = hoverIdx !== null ? safe[hoverIdx] : null;
  const tooltipLeft =
    hoverIdx !== null ? Math.min(Math.max(padL + 8, xAt(hoverIdx) - 72), W - padR - 156) : 0;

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

      <div ref={containerRef} className="relative w-full">
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="block w-full select-none">
          <defs>
            <linearGradient id="mingAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00b2be" stopOpacity="0.30" />
              <stop offset="100%" stopColor="#00b2be" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid Lines + Clean Non-Duplicate Ticks */}
          {primaryScale.ticks.map((tickVal, idx) => {
            const frac = idx / (primaryScale.ticks.length - 1);
            const y = padT + plotH * (1 - frac);
            const leadTickVal = leadsScale.ticks[idx];
            return (
              <g key={idx}>
                <line
                  x1={padL}
                  y1={y}
                  x2={W - padR}
                  y2={y}
                  stroke={idx === 0 ? "rgba(255,255,255,0.14)" : "rgba(255,255,255,0.06)"}
                  strokeDasharray={idx === 0 ? undefined : "3 3"}
                />
                <text x={padL - 10} y={y + 3.5} textAnchor="end" fill="#94a3b8" fontSize="10.5">
                  {tickVal}
                </text>
                <text x={W - padR + 10} y={y + 3.5} textAnchor="start" fill="#d97706" fontSize="10.5">
                  {leadTickVal}
                </text>
              </g>
            );
          })}

          {/* Primary Area & Line */}
          <path d={areaPath} fill="url(#mingAreaGrad)" />
          <path
            d={primaryPath}
            fill="none"
            stroke="#00b2be"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Leads Line */}
          <path
            d={leadsPath}
            fill="none"
            stroke="#fbbf24"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Visible Data Dots on Non-Zero Points */}
          {safe.map((d, i) => (
            <g key={`dot-${d.date}`}>
              {primaryVals[i] > 0 && (
                <circle
                  cx={xAt(i)}
                  cy={yPrimary(primaryVals[i])}
                  r="3.2"
                  fill="#00b2be"
                  stroke="#09090b"
                  strokeWidth="1.5"
                />
              )}
              {d.leads > 0 && (
                <circle
                  cx={xAt(i)}
                  cy={yLeads(d.leads)}
                  r="3.2"
                  fill="#fbbf24"
                  stroke="#09090b"
                  strokeWidth="1.5"
                />
              )}
            </g>
          ))}

          {/* X-axis Date Labels */}
          {labelIndices.map((idx) => (
            <text
              key={safe[idx].date}
              x={xAt(idx)}
              y={H - 8}
              textAnchor={idx === 0 ? "start" : idx === lastIdx ? "end" : "middle"}
              fill="#64748b"
              fontSize="10.5"
            >
              {formatAxisDate(safe[idx].date)}
            </text>
          ))}

          {/* Hover Vertical Indicator + Highlight Dots */}
          {hoverIdx !== null && (
            <g>
              <line
                x1={xAt(hoverIdx)}
                y1={padT}
                x2={xAt(hoverIdx)}
                y2={padT + plotH}
                stroke="rgba(255,255,255,0.28)"
                strokeDasharray="3 3"
              />
              <circle
                cx={xAt(hoverIdx)}
                cy={yPrimary(primaryVals[hoverIdx])}
                r="5"
                fill="#00b2be"
                stroke="#ffffff"
                strokeWidth="2"
              />
              <circle
                cx={xAt(hoverIdx)}
                cy={yLeads(safe[hoverIdx].leads)}
                r="5"
                fill="#fbbf24"
                stroke="#ffffff"
                strokeWidth="2"
              />
            </g>
          )}

          {/* Full-Width Interactive Hover Columns */}
          {safe.map((d, i) => {
            const colW = plotW / Math.max(1, safe.length);
            return (
              <rect
                key={`hit-${d.date}`}
                x={Math.max(padL, xAt(i) - colW / 2)}
                y={padT}
                width={colW}
                height={plotH}
                fill="transparent"
                className="cursor-crosshair"
                onMouseEnter={() => setHoverIdx(i)}
                onMouseLeave={() => setHoverIdx(null)}
              />
            );
          })}
        </svg>

        {activePoint && (
          <div
            style={{ left: `${tooltipLeft}px` }}
            className="pointer-events-none absolute top-2 w-40 rounded-xl border border-white/15 bg-zinc-950/95 px-3 py-2 text-xs shadow-xl backdrop-blur"
          >
            <div className="font-semibold text-white mb-1">{activePoint.date}</div>
            <div className="flex items-center justify-between text-gray-300">
              <span>Visitors:</span>
              <span className="font-bold text-[#00b2be]">{activePoint.visitors}</span>
            </div>
            <div className="flex items-center justify-between text-gray-300">
              <span>Pageviews:</span>
              <span className="font-semibold text-white">{activePoint.pageviews}</span>
            </div>
            <div className="flex items-center justify-between text-gray-300">
              <span>Leads:</span>
              <span className="font-bold text-amber-400">{activePoint.leads}</span>
            </div>
            <div className="flex items-center justify-between text-gray-300">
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
    <div className="flex flex-col sm:flex-row items-center gap-6 w-full">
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

      <div className="flex-1 w-full space-y-2.5">
        {items.map((item) => (
          <div key={item.label} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span className="h-2.5 w-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
              <span className="text-gray-300 capitalize truncate">{item.label}</span>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="font-semibold text-white">{item.value}</span>
              <span className="w-11 text-right text-gray-500">{item.pct}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
