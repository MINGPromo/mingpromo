"use client";

import { useEffect, useRef, useState } from "react";
import { Eye, Monitor, Smartphone } from "lucide-react";
import "@/styles/header.css";
import "@/styles/footer.css";
import "@/styles/pages/solution-page.css";
import { PreviewLanguageProvider } from "@/components/public/LanguageContext";
import { SolutionPageView } from "@/components/public/solutions/SolutionPageView";
import type { SolutionNavLink, SolutionPageInput } from "@/lib/solution-types";
import type { TypographyPresetItem } from "@/lib/typography-defaults";
import type { TheBrainPillarItem } from "@/lib/the-brain-config";

interface SolutionPageLivePreviewProps {
  page: SolutionPageInput;
  solutionLinks: SolutionNavLink[];
  typographyPresets?: TypographyPresetItem[];
  brainPillars?: TheBrainPillarItem[];
  activeTab: "general" | "hero" | "benefits" | "products" | "brainPillars" | "faq" | "cta";
}

const TAB_SECTION_TARGET: Record<
  SolutionPageLivePreviewProps["activeTab"],
  { selector: string; label: string }
> = {
  general: { selector: ".solution-hero", label: "Header & Hero" },
  hero: { selector: ".solution-hero", label: "Hero Section" },
  benefits: { selector: ".solution-benefits, .brain-architecture", label: "Benefits / Architecture" },
  products: { selector: "#products", label: "Products & Filters" },
  brainPillars: { selector: ".brain-ecosystem-section", label: "Data Pillars (The Brain)" },
  faq: { selector: "#faq", label: "FAQ Section" },
  cta: { selector: "#contact", label: "Final CTA" },
};

export function SolutionPageLivePreview({
  page,
  solutionLinks,
  typographyPresets = [],
  brainPillars,
  activeTab,
}: SolutionPageLivePreviewProps) {
  const [locale, setLocale] = useState<"en" | "id">("en");
  const [scale, setScale] = useState<number>(0.55);
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const activeTarget = TAB_SECTION_TARGET[activeTab];

  useEffect(() => {
    if (!scrollContainerRef.current) return;
    const container = scrollContainerRef.current;
    const target = container.querySelector(activeTarget.selector);
    if (target instanceof HTMLElement) {
      const containerRect = container.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      const nextTop = container.scrollTop + (targetRect.top - containerRect.top) - 12;
      container.scrollTo({ top: Math.max(0, nextTop), behavior: "smooth" });
    } else {
      container.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [activeTarget.selector, page.slug]);

  const effectiveWidth = device === "desktop" ? `${100 / scale}%` : "390px";

  return (
    <div className="flex flex-col rounded-2xl border border-white/15 bg-zinc-950 shadow-2xl overflow-hidden h-[calc(100vh-5rem)] sticky top-4">
      {/* Preview Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-zinc-900/90 px-4 py-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <Eye className="h-4 w-4 text-[#00b2be] shrink-0" />
          <span className="text-xs font-bold text-white truncate">
            Live Preview: {page.badgeText || page.slug}
          </span>
          <span className="hidden sm:inline-block rounded-full bg-[#00b2be]/15 border border-[#00b2be]/30 px-2 py-0.5 text-[10px] font-semibold text-[#00b2be] truncate">
            {activeTarget.label}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Device Mode */}
          <div className="flex items-center rounded-lg border border-white/10 bg-black/40 p-0.5">
            <button
              type="button"
              onClick={() => setDevice("desktop")}
              title="Desktop View"
              className={`rounded-md px-2 py-1 text-xs transition-colors ${
                device === "desktop" ? "bg-[#00b2be] text-white" : "text-gray-400 hover:text-white"
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setDevice("mobile")}
              title="Mobile View (390px)"
              className={`rounded-md px-2 py-1 text-xs transition-colors ${
                device === "mobile" ? "bg-[#00b2be] text-white" : "text-gray-400 hover:text-white"
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Zoom Scale */}
          {device === "desktop" && (
            <select
              value={scale}
              onChange={(e) => setScale(Number(e.target.value))}
              className="rounded-lg border border-white/10 bg-black/40 px-2 py-1 text-[11px] text-gray-300 outline-none"
              title="Preview Scale"
            >
              <option value={0.5}>50%</option>
              <option value={0.55}>55%</option>
              <option value={0.65}>65%</option>
              <option value={0.8}>80%</option>
              <option value={1}>100%</option>
            </select>
          )}

          {/* Locale Switch */}
          <div className="flex items-center rounded-lg border border-white/10 bg-black/40 p-0.5">
            <button
              type="button"
              onClick={() => setLocale("en")}
              className={`rounded-md px-2 py-0.5 text-[11px] font-bold transition-colors ${
                locale === "en" ? "bg-[#ffcf00] text-black" : "text-gray-400 hover:text-white"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLocale("id")}
              className={`rounded-md px-2 py-0.5 text-[11px] font-bold transition-colors ${
                locale === "id" ? "bg-[#ffcf00] text-black" : "text-gray-400 hover:text-white"
              }`}
            >
              ID
            </button>
          </div>
        </div>
      </div>

      {/* Preview Viewport */}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-auto bg-[#0f172a] p-3"
        onClickCapture={(e) => {
          const anchor = (e.target as HTMLElement).closest("a");
          if (anchor) e.preventDefault();
        }}
      >
        <div
          className={
            device === "mobile"
              ? "mx-auto rounded-2xl overflow-hidden border border-white/15 bg-white shadow-2xl"
              : "origin-top-left bg-white rounded-xl overflow-hidden shadow-2xl"
          }
          style={
            device === "desktop"
              ? {
                  width: effectiveWidth,
                  transform: `scale(${scale})`,
                  transformOrigin: "top left",
                }
              : { width: "390px" }
          }
        >
          <PreviewLanguageProvider locale={locale} onChangeLocale={setLocale}>
            <SolutionPageView
              page={page}
              solutionLinks={solutionLinks}
              typographyPresets={typographyPresets}
              brainPillars={brainPillars}
              preview={!page.published}
            />
          </PreviewLanguageProvider>
        </div>
      </div>
    </div>
  );
}
