"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Monitor,
  Save,
  Smartphone,
} from "lucide-react";
import { updateInsightOverview } from "@/app/actions/insight-overview";
import { MediaPickerModal } from "@/components/dashboard/media-picker-modal";
import { CollapsibleSection, SectionBulkControls } from "@/components/dashboard/collapsible-section";
import {
  InsightOverviewView,
  type InsightPostCard,
  type InsightSolutionPill,
} from "@/components/public/InsightOverviewView";
import {
  parseInsightFilterConfig,
  type InsightFilterSubtitleItem,
  type InsightOverviewInput,
} from "@/lib/insight-overview-defaults";
import type { SolutionNavLink } from "@/lib/solution-types";

interface InsightOverviewManagerProps {
  initialOverview: InsightOverviewInput;
  posts: InsightPostCard[];
  solutions: InsightSolutionPill[];
  solutionLinks: SolutionNavLink[];
}

export function InsightOverviewManager({
  initialOverview,
  posts,
  solutions,
  solutionLinks,
}: InsightOverviewManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [form, setForm] = useState<InsightOverviewInput>(initialOverview);
  const [livePreviewOpen, setLivePreviewOpen] = useState(true);
  const [locale, setLocale] = useState<"en" | "id">("en");
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [scale, setScale] = useState<number>(0.6);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [openSections, setOpenSections] = useState<Record<number, boolean>>({});
  const [activeSection, setActiveSection] = useState<number>(1);
  const toggleSection = (num: number) =>
    setOpenSections((prev) => ({ ...prev, [num]: !prev[num] }));
  const expandAll = () => setOpenSections({ 1: true, 2: true, 3: true, 4: true });
  const collapseAll = () => setOpenSections({});
  const [feedback, setFeedback] = useState<{ message: string; type: "success" | "error" } | null>(
    null
  );

  const filterItems = useMemo<InsightFilterSubtitleItem[]>(() => {
    const parsed = parseInsightFilterConfig(form.filterConfigJson);
    const bySlug = new Map(parsed.map((item) => [item.slug, item]));
    return solutions.map((sol) => ({
      slug: sol.slug,
      subtitleEn: bySlug.get(sol.slug)?.subtitleEn ?? "",
      subtitleId: bySlug.get(sol.slug)?.subtitleId ?? "",
    }));
  }, [form.filterConfigJson, solutions]);

  const updateFilterSubtitle = (
    slug: string,
    field: "subtitleEn" | "subtitleId",
    value: string
  ) => {
    const updated = filterItems.map((item) =>
      item.slug === slug ? { ...item, [field]: value } : item
    );
    setForm((prev) => ({ ...prev, filterConfigJson: JSON.stringify(updated) }));
  };

  const handleSave = () => {
    startTransition(async () => {
      try {
        await updateInsightOverview(form);
        setFeedback({ message: "Insight Overview berhasil disimpan", type: "success" });
        setTimeout(() => setFeedback(null), 3200);
        router.refresh();
      } catch (err) {
        setFeedback({
          message: err instanceof Error ? err.message : "Gagal menyimpan Insight Overview",
          type: "error",
        });
      }
    });
  };

  const effectiveWidth = device === "desktop" ? `${100 / scale}%` : "390px";

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold shadow-2xl ${
            feedback.type === "error"
              ? "bg-rose-600 text-white"
              : "bg-[#00b2be] text-white"
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          {feedback.message}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-zinc-900/90 p-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#00b2be]">
            CMS INSIGHT OVERVIEW
          </p>
          <h1 className="text-2xl font-bold text-white">Insight Overview (/blog)</h1>
          <p className="text-xs text-zinc-400">
            Atur Hero ribbon, sub-label 5 filter Solution, dan Final CTA. Artikel diambil otomatis dari Blog Posts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setLivePreviewOpen((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
              livePreviewOpen
                ? "border-[#00b2be] bg-[#00b2be]/15 text-[#00b2be]"
                : "border-white/15 bg-white/5 text-gray-300 hover:text-white"
            }`}
          >
            {livePreviewOpen ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            {livePreviewOpen ? "Tutup Live Preview" : "Live Preview"}
          </button>

          <a
            href="/blog"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-gray-200 hover:text-white"
          >
            <ExternalLink className="h-4 w-4" />
            Buka Halaman Publik
          </a>

          <button
            type="button"
            disabled={isPending}
            onClick={handleSave}
            className="inline-flex items-center gap-2 rounded-xl bg-[#ffcf00] px-4 py-2 text-xs font-bold text-black hover:opacity-90 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {isPending ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </div>
      </div>

      {/* Split Screen */}
      <div
        className={
          livePreviewOpen
            ? "grid gap-6 xl:grid-cols-[minmax(440px,0.9fr)_minmax(0,1.1fr)] items-start"
            : "space-y-6"
        }
      >
        {/* Left: Form */}
        <div className="space-y-4">
          <SectionBulkControls
            onExpandAll={expandAll}
            onCollapseAll={collapseAll}
            activeLabel={
              activeSection === 1
                ? "1. Hero Banner"
                : activeSection === 2
                ? "2. Filter Sub-labels"
                : activeSection === 3
                ? "3. Grid Heading"
                : "4. Wave Final CTA & SEO"
            }
          />
          {/* 1. Hero Banner */}
          <CollapsibleSection
            number={1}
            title="Hero Banner & Yellow Ribbon"
            isOpen={Boolean(openSections[1])}
            isActive={activeSection === 1}
            onToggle={() => toggleSection(1)}
            onFocusSection={() => setActiveSection(1)}
          >

            <div className="grid gap-3 md:grid-cols-2">
              <FieldInput
                label="Hero Title (EN)"
                value={form.heroTitleEn}
                onChange={(v) => setForm({ ...form, heroTitleEn: v })}
              />
              <FieldInput
                label="Hero Title (ID)"
                value={form.heroTitleId}
                onChange={(v) => setForm({ ...form, heroTitleId: v })}
              />
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <FieldTextarea
                label="Hero Description (EN)"
                value={form.heroDescriptionEn}
                onChange={(v) => setForm({ ...form, heroDescriptionEn: v })}
              />
              <FieldTextarea
                label="Hero Description (ID)"
                value={form.heroDescriptionId}
                onChange={(v) => setForm({ ...form, heroDescriptionId: v })}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-400">Hero Background Image</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={form.heroImage}
                  onChange={(e) => setForm({ ...form, heroImage: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs text-white outline-none focus:border-[#00b2be]"
                />
                <button
                  type="button"
                  onClick={() => setMediaOpen(true)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#00b2be]/40 bg-[#00b2be]/15 px-3 py-2 text-xs font-semibold text-[#00b2be] hover:bg-[#00b2be] hover:text-white"
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  Media Library
                </button>
              </div>
            </div>
          </CollapsibleSection>

          {/* 2. 5 Filter Subtitles */}
          <CollapsibleSection
            number={2}
            title="5 Solution Filter Sub-labels"
            isOpen={Boolean(openSections[2])}
            isActive={activeSection === 2}
            onToggle={() => toggleSection(2)}
            onFocusSection={() => setActiveSection(2)}
          >

            <div className="space-y-3">
              {solutions.map((sol) => {
                const item = filterItems.find((f) => f.slug === sol.slug);
                return (
                  <div
                    key={sol.id}
                    className="rounded-xl border border-white/10 bg-black/30 p-3 space-y-2"
                  >
                    <span className="inline-block rounded-full bg-[#00b2be]/20 px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#00b2be]">
                      {sol.badgeText}
                    </span>
                    <div className="grid gap-3 md:grid-cols-2">
                      <FieldInput
                        label="Subtitle (EN)"
                        value={item?.subtitleEn ?? ""}
                        onChange={(v) => updateFilterSubtitle(sol.slug, "subtitleEn", v)}
                      />
                      <FieldInput
                        label="Subtitle (ID)"
                        value={item?.subtitleId ?? ""}
                        onChange={(v) => updateFilterSubtitle(sol.slug, "subtitleId", v)}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </CollapsibleSection>

          {/* 3. Section Heading & Internal Link */}
          <CollapsibleSection
            number={3}
            title="Grid Heading & Internal Link"
            isOpen={Boolean(openSections[3])}
            isActive={activeSection === 3}
            onToggle={() => toggleSection(3)}
            onFocusSection={() => setActiveSection(3)}
          >

            <div className="grid gap-3 md:grid-cols-2">
              <FieldInput
                label="Section Heading (EN)"
                value={form.sectionTitleEn}
                onChange={(v) => setForm({ ...form, sectionTitleEn: v })}
              />
              <FieldInput
                label="Section Heading (ID)"
                value={form.sectionTitleId}
                onChange={(v) => setForm({ ...form, sectionTitleId: v })}
              />
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <FieldInput
                label="Bottom Internal Link Text (EN)"
                value={form.internalLinkTextEn}
                onChange={(v) => setForm({ ...form, internalLinkTextEn: v })}
              />
              <FieldInput
                label="Bottom Internal Link Text (ID)"
                value={form.internalLinkTextId}
                onChange={(v) => setForm({ ...form, internalLinkTextId: v })}
              />
            </div>
          </CollapsibleSection>

          {/* 4. Wave Final CTA & SEO */}
          <CollapsibleSection
            number={4}
            title="Wave Final CTA & SEO"
            isOpen={Boolean(openSections[4])}
            isActive={activeSection === 4}
            onToggle={() => toggleSection(4)}
            onFocusSection={() => setActiveSection(4)}
          >

            <div className="grid gap-3 md:grid-cols-2">
              <FieldInput
                label="CTA Title (EN)"
                value={form.ctaTitleEn}
                onChange={(v) => setForm({ ...form, ctaTitleEn: v })}
              />
              <FieldInput
                label="CTA Title (ID)"
                value={form.ctaTitleId}
                onChange={(v) => setForm({ ...form, ctaTitleId: v })}
              />
              <FieldInput
                label="CTA Emphasis (EN)"
                value={form.ctaEmphasisEn}
                onChange={(v) => setForm({ ...form, ctaEmphasisEn: v })}
              />
              <FieldInput
                label="CTA Emphasis (ID)"
                value={form.ctaEmphasisId}
                onChange={(v) => setForm({ ...form, ctaEmphasisId: v })}
              />
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <FieldTextarea
                label="CTA Description (EN)"
                value={form.ctaDescriptionEn}
                onChange={(v) => setForm({ ...form, ctaDescriptionEn: v })}
              />
              <FieldTextarea
                label="CTA Description (ID)"
                value={form.ctaDescriptionId}
                onChange={(v) => setForm({ ...form, ctaDescriptionId: v })}
              />
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              <FieldInput
                label="CTA Button (EN)"
                value={form.ctaButtonLabelEn}
                onChange={(v) => setForm({ ...form, ctaButtonLabelEn: v })}
              />
              <FieldInput
                label="CTA Button (ID)"
                value={form.ctaButtonLabelId}
                onChange={(v) => setForm({ ...form, ctaButtonLabelId: v })}
              />
              <FieldInput
                label="CTA URL"
                value={form.ctaButtonHref}
                onChange={(v) => setForm({ ...form, ctaButtonHref: v })}
              />
            </div>

            <div className="grid gap-3 md:grid-cols-2 border-t border-white/10 pt-3">
              <FieldInput
                label="SEO Title (EN)"
                value={form.seoTitleEn}
                onChange={(v) => setForm({ ...form, seoTitleEn: v })}
              />
              <FieldInput
                label="SEO Title (ID)"
                value={form.seoTitleId}
                onChange={(v) => setForm({ ...form, seoTitleId: v })}
              />
              <FieldTextarea
                label="SEO Description (EN)"
                value={form.seoDescriptionEn}
                onChange={(v) => setForm({ ...form, seoDescriptionEn: v })}
              />
              <FieldTextarea
                label="SEO Description (ID)"
                value={form.seoDescriptionId}
                onChange={(v) => setForm({ ...form, seoDescriptionId: v })}
              />
            </div>
          </CollapsibleSection>
        </div>

        {/* Right: Live Preview */}
        {livePreviewOpen && (
          <div className="flex flex-col rounded-2xl border border-white/15 bg-zinc-950 shadow-2xl overflow-hidden h-[calc(100vh-5rem)] sticky top-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-zinc-900/90 px-4 py-2.5">
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-[#00b2be]" />
                <span className="text-xs font-bold text-white">Live Preview: Insight Overview</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center rounded-lg border border-white/10 bg-black/40 p-0.5">
                  <button
                    type="button"
                    onClick={() => setDevice("desktop")}
                    className={`rounded-md p-1 ${
                      device === "desktop" ? "bg-[#00b2be] text-white" : "text-gray-400"
                    }`}
                  >
                    <Monitor className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDevice("mobile")}
                    className={`rounded-md p-1 ${
                      device === "mobile" ? "bg-[#00b2be] text-white" : "text-gray-400"
                    }`}
                  >
                    <Smartphone className="h-3.5 w-3.5" />
                  </button>
                </div>

                {device === "desktop" && (
                  <select
                    value={scale}
                    onChange={(e) => setScale(Number(e.target.value))}
                    className="rounded-lg border border-white/10 bg-black/40 px-2 py-1 text-[11px] text-gray-200 outline-none"
                  >
                    <option value={0.5}>50%</option>
                    <option value={0.6}>60%</option>
                    <option value={0.75}>75%</option>
                    <option value={1}>100%</option>
                  </select>
                )}

                <div className="flex items-center rounded-lg border border-white/10 bg-black/40 p-0.5 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setLocale("en")}
                    className={`rounded-md px-2 py-0.5 ${
                      locale === "en" ? "bg-[#ffcf00] text-black" : "text-gray-400"
                    }`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => setLocale("id")}
                    className={`rounded-md px-2 py-0.5 ${
                      locale === "id" ? "bg-[#ffcf00] text-black" : "text-gray-400"
                    }`}
                  >
                    ID
                  </button>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-auto bg-zinc-900/60 p-3">
              <div
                className={`mx-auto bg-white shadow-xl overflow-hidden ${
                  device === "mobile" ? "rounded-[24px] border-4 border-zinc-800 w-[390px]" : "w-full rounded-lg"
                }`}
              >
                <div
                  style={
                    device === "desktop"
                      ? {
                          width: effectiveWidth,
                          transform: `scale(${scale})`,
                          transformOrigin: "top left",
                        }
                      : undefined
                  }
                >
                  <InsightOverviewView
                    overview={form}
                    posts={posts}
                    solutions={solutions}
                    solutionLinks={solutionLinks}
                    forcedLang={locale}
                    hideChrome
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <MediaPickerModal
        isOpen={mediaOpen}
        title="Pilih Hero Image Insight Overview"
        onClose={() => setMediaOpen(false)}
        onSelect={(url) => {
          setForm((prev) => ({ ...prev, heroImage: url }));
          setMediaOpen(false);
        }}
      />
    </div>
  );
}

function FieldInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block space-y-1">
      <span className="text-xs font-medium text-zinc-400">{label}</span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs text-white outline-none focus:border-[#00b2be]"
      />
    </label>
  );
}

function FieldTextarea({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block space-y-1">
      <span className="text-xs font-medium text-zinc-400">{label}</span>
      <textarea
        rows={2}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs text-white outline-none focus:border-[#00b2be]"
      />
    </label>
  );
}
