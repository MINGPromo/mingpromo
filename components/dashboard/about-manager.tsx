"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Eye,
  EyeOff,
  Image as ImageIcon,
  ImagePlus,
  Loader2,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { saveAboutPageData } from "@/app/actions/about";
import { uploadImage } from "@/app/actions/upload";
import { useImageEditor } from "@/components/dashboard/image-editor-provider";
import { CollapsibleSection } from "@/components/dashboard/collapsible-section";
import { MediaPickerModal } from "@/components/dashboard/media-picker-modal";
import { AboutPageView } from "@/components/public/AboutPageView";
import type {
  AboutJobOpeningInput,
  AboutMilestoneInput,
  AboutPageConfigInput,
} from "@/lib/about-defaults";

function FieldPair({
  label,
  valueEn,
  valueId,
  onChangeEn,
  onChangeId,
  multiline = false,
  rows = 3,
}: {
  label: string;
  valueEn: string;
  valueId: string;
  onChangeEn: (value: string) => void;
  onChangeId: (value: string) => void;
  multiline?: boolean;
  rows?: number;
}) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <label className="block space-y-1.5">
        <span className="text-xs font-medium text-zinc-300">{label} — EN</span>
        {multiline ? (
          <textarea
            rows={rows}
            value={valueEn}
            onChange={(e) => onChangeEn(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm text-white outline-none focus:border-[#00b2be]"
          />
        ) : (
          <input
            type="text"
            value={valueEn}
            onChange={(e) => onChangeEn(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm text-white outline-none focus:border-[#00b2be]"
          />
        )}
      </label>
      <label className="block space-y-1.5">
        <span className="text-xs font-medium text-zinc-300">{label} — ID</span>
        {multiline ? (
          <textarea
            rows={rows}
            value={valueId}
            onChange={(e) => onChangeId(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm text-white outline-none focus:border-[#00b2be]"
          />
        ) : (
          <input
            type="text"
            value={valueId}
            onChange={(e) => onChangeId(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm text-white outline-none focus:border-[#00b2be]"
          />
        )}
      </label>
    </div>
  );
}

export function AboutManager({
  initialConfig,
  initialMilestones,
  initialJobs,
}: {
  initialConfig: AboutPageConfigInput;
  initialMilestones: AboutMilestoneInput[];
  initialJobs: AboutJobOpeningInput[];
}) {
  const router = useRouter();
  const { editImage } = useImageEditor();
  const [config, setConfig] = useState<AboutPageConfigInput>(initialConfig);
  const [milestones, setMilestones] = useState<AboutMilestoneInput[]>(initialMilestones);
  const [jobs, setJobs] = useState<AboutJobOpeningInput[]>(initialJobs);
  const [saving, setSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [pickerTarget, setPickerTarget] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(true);
  const [openSections, setOpenSections] = useState<Record<number, boolean>>({ 1: true });
  const [status, setStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const toggleSection = (num: number) => {
    setOpenSections((prev) => ({ ...prev, [num]: !prev[num] }));
  };

  const setField = <K extends keyof AboutPageConfigInput>(key: K, value: AboutPageConfigInput[K]) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const handleUpload = async (target: string, file?: File | null) => {
    if (!file) return;
    const edited = await editImage(file);
    if (!edited) return;
    setUploadingKey(target);
    setStatus(null);
    try {
      const formData = new FormData();
      formData.append("file", edited.file);
      if (edited.customName) {
        formData.append("customName", edited.customName);
      }
      const url = await uploadImage(formData);
      if (target === "heroImage") setField("heroImage", url);
      else if (target === "whoImage") setField("whoImage", url);
      else if (target === "careerImage") setField("careerImage", url);
      else if (target.startsWith("milestone:")) {
        const idx = Number(target.split(":")[1]);
        setMilestones((prev) =>
          prev.map((m, i) => (i === idx ? { ...m, imageUrl: url } : m)),
        );
      } else if (target.startsWith("job:")) {
        const idx = Number(target.split(":")[1]);
        setJobs((prev) =>
          prev.map((j, i) => (i === idx ? { ...j, coverImage: url } : j)),
        );
      }
      setStatus({ type: "success", text: "Foto berhasil di-upload." });
    } catch (error) {
      setStatus({
        type: "error",
        text: error instanceof Error ? error.message : "Gagal upload foto.",
      });
    } finally {
      setUploadingKey(null);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setStatus(null);
    const res = await saveAboutPageData(config, milestones, jobs);
    setSaving(false);
    if (res.success) {
      setStatus({ type: "success", text: "Perubahan halaman About Us berhasil disimpan." });
      router.refresh();
    } else {
      setStatus({ type: "error", text: res.error });
    }
  };

  const moveMilestone = (index: number, delta: -1 | 1) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= milestones.length) return;
    setMilestones((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(nextIdx, 0, item);
      return copy;
    });
  };

  const moveJob = (index: number, delta: -1 | 1) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= jobs.length) return;
    setJobs((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(nextIdx, 0, item);
      return copy;
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">About Us Page</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Kelola konten Hero, Who We Are, Timeline Milestones, dan SEO untuk halaman /about.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="/about"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-zinc-200 hover:border-white/25"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Buka /about
          </a>
          <button
            type="button"
            onClick={() => setShowPreview((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-zinc-200 hover:border-white/25"
          >
            {showPreview ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {showPreview ? "Tutup Preview" : "Live Preview"}
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#00b2be] px-4 py-2 text-sm font-bold text-white hover:bg-[#009aa5] disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Simpan Perubahan
          </button>
        </div>
      </div>

      {status && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            status.type === "success"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
              : "border-rose-500/30 bg-rose-500/10 text-rose-300"
          }`}
        >
          {status.text}
        </div>
      )}

      <div className={showPreview ? "grid gap-6 xl:grid-cols-[minmax(440px,0.95fr)_minmax(0,1.05fr)] items-start" : ""}>
        <div className="space-y-4">
          <CollapsibleSection
            number={1}
            title="Hero Banner"
            description="Judul, subteks, tombol CTA, dan foto latar hero."
            isOpen={Boolean(openSections[1])}
            onToggle={() => toggleSection(1)}
          >
            <div className="space-y-4">
              <FieldPair
                label="Judul Baris 1"
                valueEn={config.heroTitleLine1En}
                valueId={config.heroTitleLine1Id}
                onChangeEn={(v) => setField("heroTitleLine1En", v)}
                onChangeId={(v) => setField("heroTitleLine1Id", v)}
              />
              <FieldPair
                label="Judul Emphasis (Kuning)"
                valueEn={config.heroTitleEmphasisEn}
                valueId={config.heroTitleEmphasisId}
                onChangeEn={(v) => setField("heroTitleEmphasisEn", v)}
                onChangeId={(v) => setField("heroTitleEmphasisId", v)}
              />
              <FieldPair
                multiline
                rows={2}
                label="Subtitle"
                valueEn={config.heroSubtitleEn}
                valueId={config.heroSubtitleId}
                onChangeEn={(v) => setField("heroSubtitleEn", v)}
                onChangeId={(v) => setField("heroSubtitleId", v)}
              />
              <FieldPair
                label="Tombol Utama (Teal)"
                valueEn={config.heroPrimaryCtaLabelEn}
                valueId={config.heroPrimaryCtaLabelId}
                onChangeEn={(v) => setField("heroPrimaryCtaLabelEn", v)}
                onChangeId={(v) => setField("heroPrimaryCtaLabelId", v)}
              />
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-zinc-300">URL Tombol Utama</span>
                <input
                  type="text"
                  value={config.heroPrimaryCtaHref}
                  onChange={(e) => setField("heroPrimaryCtaHref", e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm text-white outline-none focus:border-[#00b2be]"
                />
              </label>
              <FieldPair
                label="Tombol Sekunder (Outline)"
                valueEn={config.heroSecondaryCtaLabelEn}
                valueId={config.heroSecondaryCtaLabelId}
                onChangeEn={(v) => setField("heroSecondaryCtaLabelEn", v)}
                onChangeId={(v) => setField("heroSecondaryCtaLabelId", v)}
              />
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-zinc-300">URL Tombol Sekunder</span>
                <input
                  type="text"
                  value={config.heroSecondaryCtaHref}
                  onChange={(e) => setField("heroSecondaryCtaHref", e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm text-white outline-none focus:border-[#00b2be]"
                />
              </label>
              <div className="space-y-2">
                <span className="text-xs font-medium text-zinc-300">Foto Latar Hero</span>
                <div className="flex flex-wrap items-center gap-3">
                  <img
                    src={config.heroImage || "/assets/media/eco-the-roadside.webp"}
                    alt="Hero"
                    className="h-16 w-28 rounded-xl border border-white/10 object-cover"
                  />
                  <input
                    type="text"
                    value={config.heroImage}
                    onChange={(e) => setField("heroImage", e.target.value)}
                    className="flex-1 min-w-[180px] rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs text-white outline-none focus:border-[#00b2be]"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-200 hover:border-[#00b2be]">
                    {uploadingKey === "heroImage" ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <ImagePlus className="h-3.5 w-3.5" />
                    )}
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleUpload("heroImage", e.target.files?.[0])}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setPickerTarget("heroImage")}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-200 hover:border-[#00b2be]"
                  >
                    <ImageIcon className="h-3.5 w-3.5" />
                    Media Library
                  </button>
                </div>
              </div>
            </div>
          </CollapsibleSection>

          <CollapsibleSection
            number={2}
            title="Who We Are"
            description="Eyebrow, heading 3 bagian, paragraf isi (pisahkan baris kosong), dan foto kanan."
            isOpen={Boolean(openSections[2])}
            onToggle={() => toggleSection(2)}
          >
            <div className="space-y-4">
              <FieldPair
                label="Eyebrow"
                valueEn={config.whoEyebrowEn}
                valueId={config.whoEyebrowId}
                onChangeEn={(v) => setField("whoEyebrowEn", v)}
                onChangeId={(v) => setField("whoEyebrowId", v)}
              />
              <FieldPair
                label="Judul Awal"
                valueEn={config.whoTitleLine1En}
                valueId={config.whoTitleLine1Id}
                onChangeEn={(v) => setField("whoTitleLine1En", v)}
                onChangeId={(v) => setField("whoTitleLine1Id", v)}
              />
              <FieldPair
                label="Judul Emphasis (Kuning)"
                valueEn={config.whoTitleEmphasisEn}
                valueId={config.whoTitleEmphasisId}
                onChangeEn={(v) => setField("whoTitleEmphasisEn", v)}
                onChangeId={(v) => setField("whoTitleEmphasisId", v)}
              />
              <FieldPair
                label="Judul Akhir"
                valueEn={config.whoTitleLine2En}
                valueId={config.whoTitleLine2Id}
                onChangeEn={(v) => setField("whoTitleLine2En", v)}
                onChangeId={(v) => setField("whoTitleLine2Id", v)}
              />
              <FieldPair
                multiline
                rows={7}
                label="Paragraf Isi (pisahkan antar paragraf dengan 1 baris kosong)"
                valueEn={config.whoBodyEn}
                valueId={config.whoBodyId}
                onChangeEn={(v) => setField("whoBodyEn", v)}
                onChangeId={(v) => setField("whoBodyId", v)}
              />
              <div className="space-y-2">
                <span className="text-xs font-medium text-zinc-300">Foto Kanan (Who We Are)</span>
                <div className="flex flex-wrap items-center gap-3">
                  <img
                    src={config.whoImage || "/assets/media/about-who-we-are.webp"}
                    alt="Who We Are"
                    className="h-16 w-24 rounded-xl border border-white/10 object-cover"
                  />
                  <input
                    type="text"
                    value={config.whoImage}
                    onChange={(e) => setField("whoImage", e.target.value)}
                    className="flex-1 min-w-[180px] rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs text-white outline-none focus:border-[#00b2be]"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-200 hover:border-[#00b2be]">
                    {uploadingKey === "whoImage" ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <ImagePlus className="h-3.5 w-3.5" />
                    )}
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleUpload("whoImage", e.target.files?.[0])}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setPickerTarget("whoImage")}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-200 hover:border-[#00b2be]"
                  >
                    <ImageIcon className="h-3.5 w-3.5" />
                    Media Library
                  </button>
                </div>
              </div>
            </div>
          </CollapsibleSection>

          <CollapsibleSection
            number={3}
            title="The Journey (Milestones)"
            description="Header timeline & daftar kartu milestone S-curve."
            isOpen={Boolean(openSections[3])}
            onToggle={() => toggleSection(3)}
          >
            <div className="space-y-5">
              <FieldPair
                label="Eyebrow"
                valueEn={config.journeyEyebrowEn}
                valueId={config.journeyEyebrowId}
                onChangeEn={(v) => setField("journeyEyebrowEn", v)}
                onChangeId={(v) => setField("journeyEyebrowId", v)}
              />
              <FieldPair
                label="Judul Utama"
                valueEn={config.journeyTitleLine1En}
                valueId={config.journeyTitleLine1Id}
                onChangeEn={(v) => setField("journeyTitleLine1En", v)}
                onChangeId={(v) => setField("journeyTitleLine1Id", v)}
              />
              <FieldPair
                label="Judul Emphasis (Kuning)"
                valueEn={config.journeyTitleEmphasisEn}
                valueId={config.journeyTitleEmphasisId}
                onChangeEn={(v) => setField("journeyTitleEmphasisEn", v)}
                onChangeId={(v) => setField("journeyTitleEmphasisId", v)}
              />
              <FieldPair
                multiline
                rows={2}
                label="Deskripsi Kanan"
                valueEn={config.journeyDescriptionEn}
                valueId={config.journeyDescriptionId}
                onChangeEn={(v) => setField("journeyDescriptionEn", v)}
                onChangeId={(v) => setField("journeyDescriptionId", v)}
              />

              <div className="space-y-3 pt-2 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-white">
                    Daftar Milestone ({milestones.length})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setMilestones((prev) => [
                        ...prev,
                        {
                          year: "2027",
                          imageUrl: "/assets/media/about-timeline/mobile-stage.webp",
                          descriptionEn: "New milestone description.",
                          descriptionId: "Deskripsi milestone baru.",
                          isLatest: false,
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-white/25 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:border-[#00b2be] hover:text-[#00b2be]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Tambah Milestone
                  </button>
                </div>

                {milestones.map((item, idx) => (
                  <div
                    key={item.id ?? `ms-${idx}`}
                    className="space-y-3 rounded-xl border border-white/10 bg-black/35 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span className="rounded-full bg-[#00b2be]/20 px-2.5 py-0.5 text-xs font-bold text-[#00b2be]">
                          #{idx + 1}
                        </span>
                        <input
                          type="text"
                          value={item.year}
                          onChange={(e) =>
                            setMilestones((prev) =>
                              prev.map((m, i) => (i === idx ? { ...m, year: e.target.value } : m)),
                            )
                          }
                          placeholder="Tahun"
                          className="w-24 rounded-lg border border-white/10 bg-black/50 px-2.5 py-1 text-sm font-bold text-white outline-none focus:border-[#00b2be]"
                        />
                        <label className="inline-flex items-center gap-1.5 text-xs text-zinc-300 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={item.isLatest}
                            onChange={(e) =>
                              setMilestones((prev) =>
                                prev.map((m, i) =>
                                  i === idx ? { ...m, isLatest: e.target.checked } : m,
                                ),
                              )
                            }
                            className="accent-[#ffcf00]"
                          />
                          <span>Highlight Kuning</span>
                        </label>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveMilestone(idx, -1)}
                          disabled={idx === 0}
                          className="rounded-lg border border-white/10 p-1.5 text-zinc-300 hover:bg-white/10 disabled:opacity-30"
                        >
                          <ChevronUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveMilestone(idx, 1)}
                          disabled={idx === milestones.length - 1}
                          className="rounded-lg border border-white/10 p-1.5 text-zinc-300 hover:bg-white/10 disabled:opacity-30"
                        >
                          <ChevronDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setMilestones((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="rounded-lg border border-rose-500/30 p-1.5 text-rose-400 hover:bg-rose-500/15"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <FieldPair
                      multiline
                      rows={2}
                      label="Deskripsi"
                      valueEn={item.descriptionEn}
                      valueId={item.descriptionId}
                      onChangeEn={(v) =>
                        setMilestones((prev) =>
                          prev.map((m, i) => (i === idx ? { ...m, descriptionEn: v } : m)),
                        )
                      }
                      onChangeId={(v) =>
                        setMilestones((prev) =>
                          prev.map((m, i) => (i === idx ? { ...m, descriptionId: v } : m)),
                        )
                      }
                    />

                    <div className="flex flex-wrap items-center gap-3">
                      <img
                        src={item.imageUrl || "/assets/media/milestones/neon-box.webp"}
                        alt={item.year}
                        className="h-12 w-20 rounded-lg border border-white/10 object-cover"
                      />
                      <input
                        type="text"
                        value={item.imageUrl}
                        onChange={(e) =>
                          setMilestones((prev) =>
                            prev.map((m, i) => (i === idx ? { ...m, imageUrl: e.target.value } : m)),
                          )
                        }
                        className="flex-1 min-w-[160px] rounded-xl border border-white/10 bg-black/50 px-3 py-1.5 text-xs text-white outline-none focus:border-[#00b2be]"
                      />
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:border-[#00b2be]">
                        {uploadingKey === `milestone:${idx}` ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <ImagePlus className="h-3.5 w-3.5" />
                        )}
                        Upload
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleUpload(`milestone:${idx}`, e.target.files?.[0])}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => setPickerTarget(`milestone:${idx}`)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:border-[#00b2be]"
                      >
                        <ImageIcon className="h-3.5 w-3.5" />
                        Media Library
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CollapsibleSection>

          <CollapsibleSection
            number={4}
            title="Career at MING"
            description="Header lowongan kerja, foto tim kanan, dan daftar posisi terbuka."
            isOpen={Boolean(openSections[4])}
            onToggle={() => toggleSection(4)}
          >
            <div className="space-y-5">
              <FieldPair
                label="Eyebrow"
                valueEn={config.careerEyebrowEn}
                valueId={config.careerEyebrowId}
                onChangeEn={(v) => setField("careerEyebrowEn", v)}
                onChangeId={(v) => setField("careerEyebrowId", v)}
              />
              <FieldPair
                label="Judul Baris 1"
                valueEn={config.careerTitleLine1En}
                valueId={config.careerTitleLine1Id}
                onChangeEn={(v) => setField("careerTitleLine1En", v)}
                onChangeId={(v) => setField("careerTitleLine1Id", v)}
              />
              <FieldPair
                label="Judul Emphasis (Kuning)"
                valueEn={config.careerTitleEmphasisEn}
                valueId={config.careerTitleEmphasisId}
                onChangeEn={(v) => setField("careerTitleEmphasisEn", v)}
                onChangeId={(v) => setField("careerTitleEmphasisId", v)}
              />
              <FieldPair
                multiline
                rows={2}
                label="Deskripsi"
                valueEn={config.careerDescriptionEn}
                valueId={config.careerDescriptionId}
                onChangeEn={(v) => setField("careerDescriptionEn", v)}
                onChangeId={(v) => setField("careerDescriptionId", v)}
              />
              <FieldPair
                label="Judul Sub-section Lowongan"
                valueEn={config.careerOpeningsTitleEn}
                valueId={config.careerOpeningsTitleId}
                onChangeEn={(v) => setField("careerOpeningsTitleEn", v)}
                onChangeId={(v) => setField("careerOpeningsTitleId", v)}
              />

              <div className="space-y-2">
                <span className="text-xs font-medium text-zinc-300">Foto Banner Tim (Kanan)</span>
                <div className="flex flex-wrap items-center gap-3">
                  <img
                    src={config.careerImage || "/assets/media/about-career-banner.webp"}
                    alt="Career Banner"
                    className="h-14 w-32 rounded-xl border border-white/10 object-cover"
                  />
                  <input
                    type="text"
                    value={config.careerImage}
                    onChange={(e) => setField("careerImage", e.target.value)}
                    className="flex-1 min-w-[180px] rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs text-white outline-none focus:border-[#00b2be]"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-200 hover:border-[#00b2be]">
                    {uploadingKey === "careerImage" ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <ImagePlus className="h-3.5 w-3.5" />
                    )}
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleUpload("careerImage", e.target.files?.[0])}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setPickerTarget("careerImage")}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-200 hover:border-[#00b2be]"
                  >
                    <ImageIcon className="h-3.5 w-3.5" />
                    Media Library
                  </button>
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-white">
                    Current Openings ({jobs.length})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setJobs((prev) => [
                        ...prev,
                        {
                          titleEn: "New Position",
                          titleId: "Posisi Baru",
                          departmentEn: "Marketing",
                          departmentId: "Pemasaran",
                          cardStyle: "image",
                          coverImage: "/assets/media/about-timeline/led-roadside.webp",
                          descriptionEn: "Describe the role and responsibilities.",
                          descriptionId: "Jelaskan peran dan tanggung jawab posisi ini.",
                          highlightsEn: "",
                          highlightsId: "",
                          location: "Jakarta",
                          employmentType: "Full-time",
                          experience: "1-3 years",
                          applyHref: "/contact",
                          isActive: true,
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-white/25 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:border-[#00b2be] hover:text-[#00b2be]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Tambah Lowongan
                  </button>
                </div>

                {jobs.map((job, idx) => (
                  <div
                    key={job.id ?? `job-${idx}`}
                    className="space-y-3 rounded-xl border border-white/10 bg-black/35 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="rounded-full bg-[#00b2be]/20 px-2.5 py-0.5 text-xs font-bold text-[#00b2be]">
                          Posisi #{idx + 1}
                        </span>
                        <select
                          value={job.cardStyle}
                          onChange={(e) =>
                            setJobs((prev) =>
                              prev.map((j, i) =>
                                i === idx ? { ...j, cardStyle: e.target.value } : j,
                              ),
                            )
                          }
                          className="rounded-lg border border-white/10 bg-zinc-900 px-2.5 py-1 text-xs text-white outline-none focus:border-[#00b2be]"
                        >
                          <option value="image">Gaya Kartu: Foto Atas</option>
                          <option value="highlight">Gaya Kartu: Highlight Checklist</option>
                        </select>
                        <label className="inline-flex items-center gap-1.5 text-xs text-zinc-300 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={job.isActive}
                            onChange={(e) =>
                              setJobs((prev) =>
                                prev.map((j, i) =>
                                  i === idx ? { ...j, isActive: e.target.checked } : j,
                                ),
                              )
                            }
                            className="accent-[#00b2be]"
                          />
                          <span>Aktif</span>
                        </label>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveJob(idx, -1)}
                          disabled={idx === 0}
                          className="rounded-lg border border-white/10 p-1.5 text-zinc-300 hover:bg-white/10 disabled:opacity-30"
                        >
                          <ChevronUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveJob(idx, 1)}
                          disabled={idx === jobs.length - 1}
                          className="rounded-lg border border-white/10 p-1.5 text-zinc-300 hover:bg-white/10 disabled:opacity-30"
                        >
                          <ChevronDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setJobs((prev) => prev.filter((_, i) => i !== idx))}
                          className="rounded-lg border border-rose-500/30 p-1.5 text-rose-400 hover:bg-rose-500/15"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <FieldPair
                      label="Nama Posisi"
                      valueEn={job.titleEn}
                      valueId={job.titleId}
                      onChangeEn={(v) =>
                        setJobs((prev) =>
                          prev.map((j, i) => (i === idx ? { ...j, titleEn: v } : j)),
                        )
                      }
                      onChangeId={(v) =>
                        setJobs((prev) =>
                          prev.map((j, i) => (i === idx ? { ...j, titleId: v } : j)),
                        )
                      }
                    />

                    <FieldPair
                      label="Badge Departemen"
                      valueEn={job.departmentEn}
                      valueId={job.departmentId}
                      onChangeEn={(v) =>
                        setJobs((prev) =>
                          prev.map((j, i) => (i === idx ? { ...j, departmentEn: v } : j)),
                        )
                      }
                      onChangeId={(v) =>
                        setJobs((prev) =>
                          prev.map((j, i) => (i === idx ? { ...j, departmentId: v } : j)),
                        )
                      }
                    />

                    <FieldPair
                      multiline
                      rows={2}
                      label="Deskripsi Singkat"
                      valueEn={job.descriptionEn}
                      valueId={job.descriptionId}
                      onChangeEn={(v) =>
                        setJobs((prev) =>
                          prev.map((j, i) => (i === idx ? { ...j, descriptionEn: v } : j)),
                        )
                      }
                      onChangeId={(v) =>
                        setJobs((prev) =>
                          prev.map((j, i) => (i === idx ? { ...j, descriptionId: v } : j)),
                        )
                      }
                    />

                    {job.cardStyle === "highlight" && (
                      <FieldPair
                        multiline
                        rows={3}
                        label="Poin Checklist (1 baris = 1 poin)"
                        valueEn={job.highlightsEn}
                        valueId={job.highlightsId}
                        onChangeEn={(v) =>
                          setJobs((prev) =>
                            prev.map((j, i) => (i === idx ? { ...j, highlightsEn: v } : j)),
                          )
                        }
                        onChangeId={(v) =>
                          setJobs((prev) =>
                            prev.map((j, i) => (i === idx ? { ...j, highlightsId: v } : j)),
                          )
                        }
                      />
                    )}

                    <div className="grid gap-3 md:grid-cols-4">
                      <label className="block space-y-1">
                        <span className="text-[11px] text-zinc-400">Lokasi</span>
                        <input
                          type="text"
                          value={job.location}
                          onChange={(e) =>
                            setJobs((prev) =>
                              prev.map((j, i) => (i === idx ? { ...j, location: e.target.value } : j)),
                            )
                          }
                          className="w-full rounded-lg border border-white/10 bg-black/50 px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#00b2be]"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-[11px] text-zinc-400">Tipe Kerja</span>
                        <input
                          type="text"
                          value={job.employmentType}
                          onChange={(e) =>
                            setJobs((prev) =>
                              prev.map((j, i) =>
                                i === idx ? { ...j, employmentType: e.target.value } : j,
                              ),
                            )
                          }
                          className="w-full rounded-lg border border-white/10 bg-black/50 px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#00b2be]"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-[11px] text-zinc-400">Pengalaman</span>
                        <input
                          type="text"
                          value={job.experience}
                          onChange={(e) =>
                            setJobs((prev) =>
                              prev.map((j, i) =>
                                i === idx ? { ...j, experience: e.target.value } : j,
                              ),
                            )
                          }
                          className="w-full rounded-lg border border-white/10 bg-black/50 px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#00b2be]"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-[11px] text-zinc-400">Link Apply Now</span>
                        <input
                          type="text"
                          value={job.applyHref}
                          onChange={(e) =>
                            setJobs((prev) =>
                              prev.map((j, i) =>
                                i === idx ? { ...j, applyHref: e.target.value } : j,
                              ),
                            )
                          }
                          className="w-full rounded-lg border border-white/10 bg-black/50 px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#00b2be]"
                        />
                      </label>
                    </div>

                    {job.cardStyle !== "highlight" && (
                      <div className="flex flex-wrap items-center gap-3">
                        <img
                          src={job.coverImage || "/assets/media/about-timeline/led-roadside.webp"}
                          alt={job.titleEn}
                          className="h-12 w-20 rounded-lg border border-white/10 object-cover"
                        />
                        <input
                          type="text"
                          value={job.coverImage}
                          onChange={(e) =>
                            setJobs((prev) =>
                              prev.map((j, i) =>
                                i === idx ? { ...j, coverImage: e.target.value } : j,
                              ),
                            )
                          }
                          className="flex-1 min-w-[160px] rounded-xl border border-white/10 bg-black/50 px-3 py-1.5 text-xs text-white outline-none focus:border-[#00b2be]"
                        />
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:border-[#00b2be]">
                          {uploadingKey === `job:${idx}` ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <ImagePlus className="h-3.5 w-3.5" />
                          )}
                          Upload
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleUpload(`job:${idx}`, e.target.files?.[0])}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => setPickerTarget(`job:${idx}`)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:border-[#00b2be]"
                        >
                          <ImageIcon className="h-3.5 w-3.5" />
                          Media Library
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </CollapsibleSection>

          <CollapsibleSection
            number={5}
            title="SEO Metadata"
            description="Meta title dan description halaman /about."
            isOpen={Boolean(openSections[5])}
            onToggle={() => toggleSection(5)}
          >
            <div className="space-y-4">
              <FieldPair
                label="SEO Title"
                valueEn={config.seoTitleEn}
                valueId={config.seoTitleId}
                onChangeEn={(v) => setField("seoTitleEn", v)}
                onChangeId={(v) => setField("seoTitleId", v)}
              />
              <FieldPair
                multiline
                rows={3}
                label="SEO Description"
                valueEn={config.seoDescriptionEn}
                valueId={config.seoDescriptionId}
                onChangeEn={(v) => setField("seoDescriptionEn", v)}
                onChangeId={(v) => setField("seoDescriptionId", v)}
              />
            </div>
          </CollapsibleSection>
        </div>

        {showPreview && (
          <div className="sticky top-6 overflow-hidden rounded-2xl border border-white/10 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-200 bg-zinc-100 px-4 py-2 text-xs font-semibold text-zinc-600">
              <span>Live Preview — /about</span>
              <span className="text-[11px] text-zinc-400">Real-time</span>
            </div>
            <div className="max-h-[82vh] overflow-y-auto">
              <AboutPageView preview config={config} milestones={milestones} jobs={jobs} />
            </div>
          </div>
        )}
      </div>

      {pickerTarget && (
        <MediaPickerModal
          isOpen={true}
          onClose={() => setPickerTarget(null)}
          onSelect={(url) => {
            if (pickerTarget === "heroImage") setField("heroImage", url);
            else if (pickerTarget === "whoImage") setField("whoImage", url);
            else if (pickerTarget === "careerImage") setField("careerImage", url);
            else if (pickerTarget.startsWith("milestone:")) {
              const idx = Number(pickerTarget.split(":")[1]);
              setMilestones((prev) =>
                prev.map((m, i) => (i === idx ? { ...m, imageUrl: url } : m)),
              );
            } else if (pickerTarget.startsWith("job:")) {
              const idx = Number(pickerTarget.split(":")[1]);
              setJobs((prev) =>
                prev.map((j, i) => (i === idx ? { ...j, coverImage: url } : j)),
              );
            }
            setPickerTarget(null);
          }}
        />
      )}
    </div>
  );
}
