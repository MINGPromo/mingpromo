"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ExternalLink,
  Eye,
  EyeOff,
  Image as ImageIcon,
  ImagePlus,
  Loader2,
  Monitor,
  Save,
  Smartphone,
} from "lucide-react";
import "@/styles/pages/solution-page.css";
import { saveSolutionOverview, type SolutionOverviewInput } from "@/app/actions/solution-overview";
import { uploadImage } from "@/app/actions/upload";
import { useImageEditor } from "@/components/dashboard/image-editor-provider";
import { MediaPickerModal } from "@/components/dashboard/media-picker-modal";
import { CollapsibleSection, SectionBulkControls } from "@/components/dashboard/collapsible-section";
import { SolutionOverviewView } from "@/components/public/solutions/SolutionOverviewView";
import type { SolutionNavLink } from "@/lib/solution-types";
import { FontPresetSelect } from "@/components/dashboard/font-preset-select";
import type { TypographyPresetItem } from "@/lib/typography-defaults";

type OverviewCard = {
  id?: string;
  slug: string;
  badgeText: string;
  navLabelEn: string;
  navLabelId: string;
  overviewHeadlineEn: string;
  overviewHeadlineId: string;
  heroImage: string;
};

function Field({
  label,
  value,
  onChange,
  multiline = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
}) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-gray-300">{label}</span>
      {multiline ? (
        <textarea
          value={value}
          rows={4}
          onChange={(event) => onChange(event.target.value)}
          className="w-full resize-y rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm leading-6 text-white outline-none focus:border-brand"
        />
      ) : (
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-brand"
        />
      )}
    </label>
  );
}

function Pair({
  label,
  data,
  setData,
  keyEn,
  keyId,
  multiline = false,
}: {
  label: string;
  data: SolutionOverviewInput;
  setData: (next: SolutionOverviewInput) => void;
  keyEn: keyof SolutionOverviewInput;
  keyId: keyof SolutionOverviewInput;
  multiline?: boolean;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Field
        label={`${label} — EN`}
        value={String(data[keyEn] ?? "")}
        onChange={(value) => setData({ ...data, [keyEn]: value })}
        multiline={multiline}
      />
      <Field
        label={`${label} — ID`}
        value={String(data[keyId] ?? "")}
        onChange={(value) => setData({ ...data, [keyId]: value })}
        multiline={multiline}
      />
    </div>
  );
}

function NumberedPanel({
  num,
  title,
  description,
  onFocusSection,
  children,
}: {
  num: number;
  title: string;
  description?: string;
  onFocusSection?: () => void;
  children: React.ReactNode;
}) {
  return (
    <section
      onClick={onFocusSection}
      onFocus={onFocusSection}
      className="space-y-5 rounded-2xl border border-white/10 bg-zinc-900 p-6 hover:border-[#00b2be]/40 transition-colors"
    >
      <div className="flex items-start gap-3 border-b border-white/10 pb-3">
        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#00b2be] text-xs font-bold text-white mt-0.5">
          {num}
        </span>
        <div>
          <h2 className="text-lg font-semibold text-white">{title}</h2>
          {description && <p className="mt-1 text-xs text-gray-400">{description}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

export function SolutionOverviewEditor({
  initial,
  cards = [],
  solutionLinks = [],
  typographyPresets = [],
}: {
  initial: SolutionOverviewInput;
  cards?: OverviewCard[];
  solutionLinks?: SolutionNavLink[];
  typographyPresets?: TypographyPresetItem[];
}) {
  const router = useRouter();
  const { editImage } = useImageEditor();
  const [data, setData] = useState(initial);
  const [layerCards, setLayerCards] = useState<OverviewCard[]>(cards);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingCardIndex, setUploadingCardIndex] = useState<number | null>(null);
  const [mediaTarget, setMediaTarget] = useState<{ type: "hero" } | { type: "card"; index: number } | null>(null);
  const [livePreviewOpen, setLivePreviewOpen] = useState(true);
  const [locale, setLocale] = useState<"en" | "id">("en");
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [scale, setScale] = useState<number>(0.6);
  const [activeSection, setActiveSection] = useState<{ selector: string; label: string }>({
    selector: ".solution-overview-hero",
    label: "1. Hero Overview",
  });
  const [openSections, setOpenSections] = useState<Record<number, boolean>>({});
  const toggleSection = (num: number) =>
    setOpenSections((prev) => ({ ...prev, [num]: !prev[num] }));
  const expandAll = () => setOpenSections({ 1: true, 2: true, 3: true, 4: true });
  const collapseAll = () => setOpenSections({});
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [notice, setNotice] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    if (!activeSection?.selector || !scrollContainerRef.current) return;
    const container = scrollContainerRef.current;
    const target = container.querySelector(activeSection.selector);
    if (target instanceof HTMLElement) {
      const containerRect = container.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      const nextTop = container.scrollTop + (targetRect.top - containerRect.top) - 12;
      container.scrollTo({ top: Math.max(0, nextTop), behavior: "smooth" });
    }
  }, [activeSection?.selector]);

  const uploadHero = async (file: File) => {
    const edited = await editImage(file, { defaultCustomName: "solution-overview-hero" });
    if (!edited) return;
    setUploading(true);
    setNotice(null);
    try {
      const form = new FormData();
      form.append("file", edited.file);
      form.append("customName", edited.customName || "solution-overview-hero");
      setData({ ...data, heroImage: await uploadImage(form) });
    } catch (error) {
      setNotice({
        type: "error",
        message: error instanceof Error ? error.message : "Upload gagal.",
      });
    } finally {
      setUploading(false);
    }
  };

  const uploadCardImage = async (index: number, file: File) => {
    const defaultName = `solution-card-${layerCards[index]?.slug || index + 1}`;
    const edited = await editImage(file, { defaultCustomName: defaultName });
    if (!edited) return;
    setUploadingCardIndex(index);
    setNotice(null);
    try {
      const form = new FormData();
      form.append("file", edited.file);
      form.append("customName", edited.customName || defaultName);
      const url = await uploadImage(form);
      setLayerCards((prev) =>
        prev.map((c, i) => (i === index ? { ...c, heroImage: url } : c))
      );
    } catch (error) {
      setNotice({
        type: "error",
        message: error instanceof Error ? error.message : "Upload foto kartu gagal.",
      });
    } finally {
      setUploadingCardIndex(null);
    }
  };

  const save = async () => {
    setSaving(true);
    setNotice(null);
    const result = await saveSolutionOverview(data, layerCards);
    setSaving(false);
    if (!result.success) return setNotice({ type: "error", message: result.error });
    setNotice({ type: "success", message: "Overview solution berhasil disimpan." });
    router.refresh();
  };

  const effectiveWidth = device === "desktop" ? `${100 / scale}%` : "390px";

  return (
    <div className="space-y-6 pb-10">
      <header className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-zinc-900 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">
            CMS Solution
          </p>
          <h1 className="mt-1 text-2xl font-bold text-white">Solution Overview</h1>
          <p className="mt-1 text-sm text-gray-400">
            Kelola konten /solutions. Kartu carousel tetap berasal dari CMS kategori product.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setLivePreviewOpen((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors ${
              livePreviewOpen
                ? "border-[#00b2be] bg-[#00b2be]/15 text-[#00b2be]"
                : "border-white/15 bg-white/5 text-gray-300 hover:text-white"
            }`}
          >
            {livePreviewOpen ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            {livePreviewOpen ? "Tutup Live Preview" : "Live Preview"}
          </button>

          <a
            href="/solutions"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-semibold text-gray-200 hover:text-white"
          >
            <ExternalLink className="h-4 w-4" />
            Buka Halaman Publik
          </a>

          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-black disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Simpan Overview
          </button>
        </div>
      </header>

      {notice && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            notice.type === "success"
              ? "border-green-500/30 bg-green-500/10 text-green-300"
              : "border-red-500/30 bg-red-500/10 text-red-300"
          }`}
        >
          {notice.message}
        </div>
      )}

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
            activeLabel={activeSection.label}
          />
          <CollapsibleSection
            number={1}
            title="Hero Overview"
            description="Judul, deskripsi, CTA, supporting line, dan background pembuka."
            isOpen={Boolean(openSections[1])}
            isActive={activeSection.selector === ".solution-overview-hero"}
            onToggle={() => toggleSection(1)}
            onFocusSection={() =>
              setActiveSection((prev) =>
                prev.selector === ".solution-overview-hero"
                  ? prev
                  : { selector: ".solution-overview-hero", label: "1. Hero Overview" }
              )
            }
          >
            <Pair label="Judul" data={data} setData={setData} keyEn="heroTitleEn" keyId="heroTitleId" />
            <Pair
              label="Deskripsi"
              data={data}
              setData={setData}
              keyEn="heroDescriptionEn"
              keyId="heroDescriptionId"
              multiline
            />
            <div className="grid gap-4 md:grid-cols-2">
              <FontPresetSelect label="Font Judul Hero" value={data.heroTitleFontId} defaultCode="3xl" presets={typographyPresets} onChange={(val) => setData((prev) => ({ ...prev, heroTitleFontId: val }))} />
              <FontPresetSelect label="Font Deskripsi Hero" value={data.heroDescFontId} defaultCode="lg" presets={typographyPresets} onChange={(val) => setData((prev) => ({ ...prev, heroDescFontId: val }))} />
            </div>
            <Pair
              label="Primary CTA Label"
              data={data}
              setData={setData}
              keyEn="heroPrimaryCtaLabelEn"
              keyId="heroPrimaryCtaLabelId"
            />
            <Field
              label="Primary CTA URL"
              value={data.heroPrimaryCtaHref}
              onChange={(value) => setData({ ...data, heroPrimaryCtaHref: value })}
            />
            <Pair
              label="Secondary CTA Label"
              data={data}
              setData={setData}
              keyEn="heroSecondaryCtaLabelEn"
              keyId="heroSecondaryCtaLabelId"
            />
            <Field
              label="Secondary CTA URL"
              value={data.heroSecondaryCtaHref}
              onChange={(value) => setData({ ...data, heroSecondaryCtaHref: value })}
            />
            <Pair
              label="Supporting Line"
              data={data}
              setData={setData}
              keyEn="heroSupportingLineEn"
              keyId="heroSupportingLineId"
            />
            <Field
              label="Hero Image URL"
              value={data.heroImage}
              onChange={(value) => setData({ ...data, heroImage: value })}
            />
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-gray-200 hover:bg-white/10">
                <ImagePlus className="h-4 w-4" />
                {uploading ? "Mengunggah..." : "Upload Hero Image"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(event) => event.target.files?.[0] && uploadHero(event.target.files[0])}
                />
              </label>
              <button
                type="button"
                onClick={() => setMediaTarget({ type: "hero" })}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#00b2be]/40 bg-[#00b2be]/15 px-4 py-2.5 text-sm font-semibold text-[#00b2be] hover:bg-[#00b2be] hover:text-white transition-colors"
              >
                <ImageIcon className="h-4 w-4" />
                Media Library
              </button>
            </div>
          </CollapsibleSection>

          <CollapsibleSection
            number={2}
            title="Introduction"
            description="Gunakan satu baris per bagian judul. Dua baris terakhir otomatis memakai pill kuning. Pisahkan paragraf isi dengan satu baris kosong."
            isOpen={Boolean(openSections[2])}
            isActive={activeSection.selector === ".solution-overview-intro"}
            onToggle={() => toggleSection(2)}
            onFocusSection={() =>
              setActiveSection((prev) =>
                prev.selector === ".solution-overview-intro"
                  ? prev
                  : { selector: ".solution-overview-intro", label: "2. Introduction" }
              )
            }
          >
            <Pair
              label="Section Label"
              data={data}
              setData={setData}
              keyEn="introEyebrowEn"
              keyId="introEyebrowId"
            />
            <Pair
              label="Judul Multiline"
              data={data}
              setData={setData}
              keyEn="introTitleEn"
              keyId="introTitleId"
              multiline
            />
            <FontPresetSelect label="Font Judul Intro" value={data.introTitleFontId} defaultCode="2xl" presets={typographyPresets} onChange={(val) => setData((prev) => ({ ...prev, introTitleFontId: val }))} />
            <Pair label="Isi" data={data} setData={setData} keyEn="introBodyEn" keyId="introBodyId" multiline />
          </CollapsibleSection>

          <CollapsibleSection
            number={3}
            title="Five Connection Layers"
            description="Kelola 5 kartu solusi (headline EN/ID & foto latar) pada carousel /our-solution."
            isOpen={Boolean(openSections[3])}
            isActive={activeSection.selector === ".solution-overview-layers"}
            onToggle={() => toggleSection(3)}
            onFocusSection={() =>
              setActiveSection((prev) =>
                prev.selector === ".solution-overview-layers"
                  ? prev
                  : { selector: ".solution-overview-layers", label: "3. Five Layers" }
              )
            }
          >
            <div className="space-y-4">
              {layerCards.map((card, idx) => (
                <div
                  key={card.slug}
                  className="rounded-xl border border-white/10 bg-black/35 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="rounded-lg border border-[#00b2be]/30 bg-[#00b2be]/15 px-2.5 py-1 text-[11px] font-bold text-[#00b2be]">
                        Pilar #{idx + 1}
                      </span>
                      <span className="text-xs font-extrabold tracking-wide text-white uppercase">
                        {card.badgeText}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-gray-500">
                      /solutions/{card.slug}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <label className="block space-y-1">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-400">
                        Headline Kartu (EN)
                      </span>
                      <input
                        type="text"
                        value={card.overviewHeadlineEn || ""}
                        onChange={(e) =>
                          setLayerCards((prev) =>
                            prev.map((c, i) =>
                              i === idx ? { ...c, overviewHeadlineEn: e.target.value } : c
                            )
                          )
                        }
                        className="w-full rounded-lg border border-white/10 bg-black/50 px-3 py-2 text-xs text-white focus:border-brand focus:outline-none"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-brand">
                        Headline Kartu (ID)
                      </span>
                      <input
                        type="text"
                        value={card.overviewHeadlineId || ""}
                        onChange={(e) =>
                          setLayerCards((prev) =>
                            prev.map((c, i) =>
                              i === idx ? { ...c, overviewHeadlineId: e.target.value } : c
                            )
                          )
                        }
                        className="w-full rounded-lg border border-white/10 bg-black/50 px-3 py-2 text-xs text-white focus:border-brand focus:outline-none"
                      />
                    </label>
                  </div>

                  <div className="pt-2 border-t border-white/5 space-y-2">
                    <span className="block text-[11px] font-medium text-gray-400">
                      Foto Latar Belakang Kartu
                    </span>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                      <div className="w-28 h-16 rounded-lg overflow-hidden border border-white/10 bg-black/60 shrink-0">
                        {card.heroImage ? (
                          <img
                            src={card.heroImage}
                            alt={card.badgeText}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[11px] text-gray-600">
                            No Image
                          </div>
                        )}
                      </div>
                      <div className="flex-1 w-full space-y-2">
                        <input
                          type="text"
                          value={card.heroImage || ""}
                          onChange={(e) =>
                            setLayerCards((prev) =>
                              prev.map((c, i) =>
                                i === idx ? { ...c, heroImage: e.target.value } : c
                              )
                            )
                          }
                          className="w-full rounded-lg border border-white/10 bg-black/50 px-3 py-1.5 text-xs font-mono text-gray-200 focus:border-brand focus:outline-none"
                        />
                        <div className="flex flex-wrap gap-2">
                          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/15">
                            {uploadingCardIndex === idx ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <ImagePlus className="h-3.5 w-3.5 text-brand" />
                            )}
                            <span>{uploadingCardIndex === idx ? "Uploading..." : "Upload Foto Baru"}</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) uploadCardImage(idx, file);
                                e.target.value = "";
                              }}
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => setMediaTarget({ type: "card", index: idx })}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-white hover:border-brand"
                          >
                            <ImageIcon className="h-3.5 w-3.5 text-[#00b2be]" />
                            Media Library
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CollapsibleSection>

          <CollapsibleSection
            number={4}
            title="Closing CTA & SEO"
            description="Pisahkan paragraf deskripsi dengan satu baris kosong."
            isOpen={Boolean(openSections[4])}
            isActive={activeSection.selector === ".solution-overview-cta"}
            onToggle={() => toggleSection(4)}
            onFocusSection={() =>
              setActiveSection((prev) =>
                prev.selector === ".solution-overview-cta"
                  ? prev
                  : { selector: ".solution-overview-cta", label: "4. Wave Final CTA" }
              )
            }
          >
            <Pair label="Judul" data={data} setData={setData} keyEn="ctaTitleEn" keyId="ctaTitleId" />
            <Pair
              label="Kata Terakhir / Emphasis"
              data={data}
              setData={setData}
              keyEn="ctaEmphasisEn"
              keyId="ctaEmphasisId"
            />
            <Pair
              label="Deskripsi"
              data={data}
              setData={setData}
              keyEn="ctaDescriptionEn"
              keyId="ctaDescriptionId"
              multiline
            />
            <div className="grid gap-4 md:grid-cols-2">
              <FontPresetSelect label="Font Judul CTA" value={data.ctaTitleFontId} defaultCode="2xl" presets={typographyPresets} onChange={(val) => setData((prev) => ({ ...prev, ctaTitleFontId: val }))} />
              <FontPresetSelect label="Font Deskripsi CTA" value={data.ctaDescFontId} defaultCode="lg" presets={typographyPresets} onChange={(val) => setData((prev) => ({ ...prev, ctaDescFontId: val }))} />
            </div>
            <Pair
              label="Primary CTA Label"
              data={data}
              setData={setData}
              keyEn="ctaButtonLabelEn"
              keyId="ctaButtonLabelId"
            />
            <Field
              label="Primary CTA URL"
              value={data.ctaButtonHref}
              onChange={(value) => setData({ ...data, ctaButtonHref: value })}
            />
            <Pair
              label="Secondary CTA Label"
              data={data}
              setData={setData}
              keyEn="ctaSecondaryButtonLabelEn"
              keyId="ctaSecondaryButtonLabelId"
            />
            <Field
              label="Secondary CTA URL"
              value={data.ctaSecondaryButtonHref}
              onChange={(value) => setData({ ...data, ctaSecondaryButtonHref: value })}
            />
            <Pair
              label="Reassurance Line"
              data={data}
              setData={setData}
              keyEn="ctaReassuranceEn"
              keyId="ctaReassuranceId"
            />
            <div className="border-t border-white/10 pt-4 space-y-4">
              <Pair label="SEO Title" data={data} setData={setData} keyEn="seoTitleEn" keyId="seoTitleId" />
              <Pair
                label="SEO Description"
                data={data}
                setData={setData}
                keyEn="seoDescriptionEn"
                keyId="seoDescriptionId"
                multiline
              />
            </div>
          </CollapsibleSection>

          <div className="sticky bottom-4 flex justify-end">
            <button
              type="button"
              onClick={save}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-black shadow-xl disabled:opacity-50"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Simpan Perubahan
            </button>
          </div>
        </div>

        {/* Right: Live Preview */}
        {livePreviewOpen && (
          <div className="flex flex-col rounded-2xl border border-white/15 bg-zinc-950 shadow-2xl overflow-hidden h-[calc(100vh-5rem)] sticky top-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-zinc-900/90 px-4 py-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <Eye className="h-4 w-4 text-[#00b2be] shrink-0" />
                <span className="text-xs font-bold text-white truncate">
                  Live Preview: Solution Overview
                </span>
                {activeSection?.label && (
                  <span className="hidden sm:inline-block rounded-full bg-[#00b2be]/15 border border-[#00b2be]/30 px-2 py-0.5 text-[10px] font-semibold text-[#00b2be] truncate">
                    {activeSection.label}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center rounded-lg border border-white/10 bg-black/40 p-0.5">
                  <button
                    type="button"
                    onClick={() => setDevice("desktop")}
                    className={`rounded-md p-1 transition-colors ${
                      device === "desktop" ? "bg-[#00b2be] text-white" : "text-gray-400 hover:text-white"
                    }`}
                  >
                    <Monitor className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDevice("mobile")}
                    className={`rounded-md p-1 transition-colors ${
                      device === "mobile" ? "bg-[#00b2be] text-white" : "text-gray-400 hover:text-white"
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

            <div ref={scrollContainerRef} className="flex-1 overflow-auto bg-zinc-900/60 p-3">
              <div
                className={`mx-auto bg-white shadow-xl overflow-hidden ${
                  device === "mobile"
                    ? "rounded-[24px] border-4 border-zinc-800 w-[390px]"
                    : "w-full rounded-lg"
                }`}
              >
                <div
                  style={{
                    ...(device === "desktop"
                      ? {
                          width: effectiveWidth,
                          transform: `scale(${scale})`,
                          transformOrigin: "top left",
                        }
                      : {}),
                    ["--ming-teal" as string]: "#00b2be",
                    ["--ming-teal-dark" as string]: "#00838c",
                    ["--ming-yellow" as string]: "#fccd03",
                    ["--ming-charcoal" as string]: "#111827",
                    ["--font-family" as string]:
                      "'Plus Jakarta Sans', 'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
                  }}
                >
                  <SolutionOverviewView
                    overview={data}
                    cards={layerCards}
                    solutionLinks={solutionLinks}
                    typographyPresets={typographyPresets}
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
        isOpen={mediaTarget !== null}
        title={
          mediaTarget?.type === "card"
            ? `Pilih Foto Kartu ${layerCards[mediaTarget.index]?.badgeText || ""}`
            : "Pilih Hero Image Solution Overview"
        }
        onClose={() => setMediaTarget(null)}
        onSelect={(url) => {
          if (mediaTarget?.type === "hero") {
            setData((prev) => ({ ...prev, heroImage: url }));
          } else if (mediaTarget?.type === "card") {
            setLayerCards((prev) =>
              prev.map((c, i) => (i === mediaTarget.index ? { ...c, heroImage: url } : c))
            );
          }
          setMediaTarget(null);
        }}
      />
    </div>
  );
}
