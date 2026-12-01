"use client";

import { useEffect, useRef, useState } from "react";
import { Eye, Monitor, Smartphone } from "lucide-react";
import "@/styles/pages/solution-page.css";
import { MovementProductDetailView } from "@/components/public/solutions/MovementProductDetailView";
import type { FaqCategoryInput, SolutionProductInput } from "@/lib/solution-types";

interface ProductLivePreviewProps {
  product: SolutionProductInput;
  products: SolutionProductInput[];
  solutionBadge: string;
  solutionSlug: string;
  solutionFaqCategories: FaqCategoryInput[];
  activeSectionSelector?: string | null;
  activeSectionLabel?: string | null;
  onSwitchProduct?: (slug: string) => void;
}

export function ProductLivePreview({
  product,
  products,
  solutionBadge,
  solutionSlug,
  solutionFaqCategories,
  activeSectionSelector,
  activeSectionLabel,
  onSwitchProduct,
}: ProductLivePreviewProps) {
  const [locale, setLocale] = useState<"en" | "id">("en");
  const [scale, setScale] = useState<number>(0.65);
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const t = (english: string, indonesian: string) =>
    locale === "id" && indonesian ? indonesian : english;

  useEffect(() => {
    if (!activeSectionSelector || !scrollContainerRef.current) return;
    const container = scrollContainerRef.current;
    const target = container.querySelector(activeSectionSelector);
    if (target instanceof HTMLElement) {
      const containerRect = container.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      const nextTop = container.scrollTop + (targetRect.top - containerRect.top) - 12;
      container.scrollTo({ top: Math.max(0, nextTop), behavior: "smooth" });
    }
  }, [activeSectionSelector]);

  const effectiveWidth = device === "desktop" ? `${100 / scale}%` : "390px";

  return (
    <div className="flex flex-col rounded-2xl border border-white/15 bg-zinc-950 shadow-2xl overflow-hidden h-[calc(100vh-5rem)] sticky top-4">
      {/* Preview Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-zinc-900/90 px-4 py-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <Eye className="h-4 w-4 text-[#00b2be] shrink-0" />
          <span className="text-xs font-bold text-white truncate">
            Live Preview: {product.nameEn || "Produk"}
          </span>
          {activeSectionLabel && (
            <span className="hidden sm:inline-block rounded-full bg-[#00b2be]/15 border border-[#00b2be]/30 px-2 py-0.5 text-[10px] font-semibold text-[#00b2be] truncate">
              {activeSectionLabel}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Device Mode */}
          <div className="flex items-center rounded-lg border border-white/10 bg-black/40 p-0.5">
            <button
              type="button"
              onClick={() => setDevice("desktop")}
              className={`rounded-md p-1 transition-colors ${
                device === "desktop" ? "bg-[#00b2be] text-white" : "text-gray-400 hover:text-white"
              }`}
              title="Desktop View"
            >
              <Monitor className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setDevice("mobile")}
              className={`rounded-md p-1 transition-colors ${
                device === "mobile" ? "bg-[#00b2be] text-white" : "text-gray-400 hover:text-white"
              }`}
              title="Mobile View"
            >
              <Smartphone className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Zoom Scale (Desktop only) */}
          {device === "desktop" && (
            <select
              value={scale}
              onChange={(e) => setScale(Number(e.target.value))}
              className="rounded-lg border border-white/10 bg-black/40 px-2 py-1 text-[11px] text-gray-200 outline-none"
              aria-label="Zoom preview"
            >
              <option value={0.55}>55%</option>
              <option value={0.65}>65%</option>
              <option value={0.75}>75%</option>
              <option value={1}>100%</option>
            </select>
          )}

          {/* Language Switcher */}
          <div className="flex items-center rounded-lg border border-white/10 bg-black/40 p-0.5 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setLocale("en")}
              className={`rounded-md px-2 py-0.5 transition-colors ${
                locale === "en" ? "bg-[#ffcf00] text-black" : "text-gray-400 hover:text-white"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLocale("id")}
              className={`rounded-md px-2 py-0.5 transition-colors ${
                locale === "id" ? "bg-[#ffcf00] text-black" : "text-gray-400 hover:text-white"
              }`}
            >
              ID
            </button>
          </div>
        </div>
      </div>

      {/* Scrollable Preview Canvas */}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto overflow-x-hidden bg-zinc-900/60"
        onClick={(e) => {
          // Prevent anchor navigation from leaving dashboard
          const anchor = (e.target as HTMLElement).closest("a");
          if (anchor) e.preventDefault();
        }}
      >
        <div
          className={`solution-page-root bg-white text-slate-900 origin-top-left ${
            device === "mobile" ? "mx-auto my-4 rounded-2xl shadow-2xl overflow-hidden border border-white/10" : ""
          }`}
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
          <MovementProductDetailView
            product={product}
            products={products}
            solutionBadge={solutionBadge}
            solutionSlug={solutionSlug}
            solutionFaqCategories={solutionFaqCategories}
            t={t}
            onSelectProduct={(slug) => onSwitchProduct?.(slug)}
            onBackToSolution={() => {}}
          />
        </div>
      </div>
    </div>
  );
}
