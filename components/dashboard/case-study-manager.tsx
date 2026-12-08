"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Briefcase,
  CheckCircle2,
  Edit2,
  ExternalLink,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { createCaseStudy, deleteCaseStudy, reorderCaseStudies, updateCaseStudy } from "@/app/actions/case-studies";
import { CaseStudyLivePreview } from "@/components/dashboard/case-study-live-preview";
import { MediaPickerModal } from "@/components/dashboard/media-picker-modal";
import { CollapsibleSection, SectionBulkControls } from "@/components/dashboard/collapsible-section";
import type { SolutionProductCaseStudyInput } from "@/lib/solution-types";

type SolutionOption = { id: string; slug: string; badgeText: string };
type ProductOption = { id: string; nameEn: string; slug: string | null; solutionPageId: string };

type CaseStudyRecord = SolutionProductCaseStudyInput & {
  id: string;
  productId: string;
  product: {
    id: string;
    nameEn: string;
    slug: string | null;
    solutionPageId: string;
    solutionPage: { id: string; slug: string; badgeText: string };
  };
};

interface CaseStudyManagerProps {
  initialCaseStudies: CaseStudyRecord[];
  solutions: SolutionOption[];
  products: ProductOption[];
}

function buildDefaultCaseStudy(productId: string, existingCount: number): SolutionProductCaseStudyInput {
  const num = existingCount + 1;
  return {
    productId,
    slug: `new-case-study-${num}`,
    clientName: "Brand Partner",
    titleEn: `New Campaign ${num}`,
    titleId: `Kampanye Baru ${num}`,
    descriptionEn:
      "High-definition outdoor campaign engineered to capture attention across key urban routes.",
    descriptionId:
      "Kampanye luar ruang definisi tinggi yang dirancang untuk menarik perhatian di rute utama perkotaan.",
    imageUrl: "/assets/solutions/the-movement/mobile-led.webp",
    href: "/#contact",
    location: "Jakarta",
    period: "4 Weeks",
    heroTitleEn: "BRAND MOMENT",
    heroTitleId: "MOMEN BRAND",
    heroEmphasisEn: "ACROSS THE CITY.",
    heroEmphasisId: "DI SELURUH KOTA.",
    heroPrimaryCtaLabelEn: "SIMILAR TO THIS? PLAN YOURS",
    heroPrimaryCtaLabelId: "RENCANAKAN KAMPANYE SERUPA",
    heroPrimaryCtaHref: "/#contact",
    heroSecondaryCtaLabelEn: "SEE MORE WORKS",
    heroSecondaryCtaLabelId: "LIHAT KARYA LAINNYA",
    heroSecondaryCtaHref: "#works",
    storyTitleEn: "One clear objective. One visible idea.",
    storyTitleId: "Satu tujuan jelas. Satu ide yang terlihat nyata.",
    storyLeadEn:
      "A unified outdoor campaign built around high-impact visual presence and everyday commuter touchpoints.",
    storyLeadId:
      "Kampanye luar ruang terpadu yang dibangun di atas kehadiran visual kuat dan titik temu komuter sehari-hari.",
    challengeTitleEn: "SHOW UP IN THE EVERYDAY COMMUTE.",
    challengeTitleId: "HADIR DI RUTE PERJALANAN HARIAN.",
    challengeBodyEn:
      "Build campaign visibility across high-activity urban routes and put the brand message in front of people during daily travel.",
    challengeBodyId:
      "Membangun visibilitas kampanye di rute perkotaan beraktivitas tinggi dan menempatkan pesan brand di hadapan audiens selama perjalanan harian.",
    solutionTitleEn: "TURN THE ROUTE INTO A TOUCHPOINT.",
    solutionTitleId: "UBAH RUTE MENJADI TITIK TEMU BRAND.",
    solutionBodyEn:
      "Pair a prominent outdoor placement with bold, legible creative suited to the viewing environment and campaign schedule.",
    solutionBodyId:
      "Memadukan penempatan media strategis dengan materi kreatif yang tegas dan mudah dibaca sesuai lingkungan dan jadwal kampanye.",
    executionTitleEn: "Made to be seen.",
    executionTitleId: "Dirancang untuk terlihat.",
    executionDescEn:
      "The media placement, the creative adaptation, and the visual look that kept the campaign visible from the street.",
    executionDescId:
      "Penempatan media, adaptasi kreatif, dan tampilan visual yang menjaga kampanye tetap menonjol di jalanan.",
    executionImage1: "/assets/solutions/the-movement/mobile-led.webp",
    executionImage2: "/assets/media/insight/insight-mobile-led.webp",
    executionCaptionEn: "Locations, creative variations, or key moments",
    executionCaptionId: "Lokasi, variasi kreatif, atau momen utama kampanye",
    outcomesTitleEn: "The Impact. In Numbers.",
    outcomesTitleId: "Dampak Kampanye. Dalam Angka.",
    outcomesDescEn:
      "Explore how this campaign performs through measurable reach, traffic exposure, and multi-channel engagement.",
    outcomesDescId:
      "Lihat bagaimana kampanye ini bekerja melalui jangkauan terukur, eksposur lalu lintas, dan keterlibatan lintas kanal.",
    metric1Value: "1.24M",
    metric1LabelEn: "Estimated Impressions",
    metric1LabelId: "Estimasi Impresi",
    metric2Value: "425K",
    metric2LabelEn: "Unique Reach",
    metric2LabelId: "Jangkauan Unik",
    metric3Value: "425K",
    metric3LabelEn: "Route Touchpoints",
    metric3LabelId: "Titik Temu Rute",
    lockTitleEn: "Want to see complete insight?",
    lockTitleId: "Ingin melihat insight lengkapnya?",
    lockDescEn:
      "Discuss with our team to explore available campaign data, audience insights, and how a similar strategy can work for your brand.",
    lockDescId:
      "Diskusikan dengan tim kami untuk mengeksplorasi data kampanye, insight audiens, dan strategi serupa untuk brand Anda.",
    lockCtaLabelEn: "Request Campaign Insight",
    lockCtaLabelId: "Minta Insight Kampanye",
    lockCtaHref: "/#contact",
    outcomesFootnoteEn:
      "*Metrics shown represent modeled performance estimates. Full campaign reports are shared during consultation.",
    outcomesFootnoteId:
      "*Metrik di atas merupakan estimasi performa kampanye. Laporan lengkap dibagikan saat sesi konsultasi.",
    isActive: true,
  };
}

export function CaseStudyManager({
  initialCaseStudies,
  solutions,
  products,
}: CaseStudyManagerProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const defaultProductParam = searchParams.get("productId");
  const defaultCaseStudyIdParam = searchParams.get("caseStudyId");
  const defaultNewParam = searchParams.get("new");
  const matchedProduct = products.find((p) => p.id === defaultProductParam);

  const [solutionFilter, setSolutionFilter] = useState<string>(
    matchedProduct?.solutionPageId || "ALL"
  );
  const [productFilter, setProductFilter] = useState<string>(defaultProductParam || "ALL");

  // Editor state: null = list view, object = editing/creating with live preview
  const [editingId, setEditingId] = useState<string | "NEW" | null>(null);
  const [targetProductId, setTargetProductId] = useState<string>(
    defaultProductParam || (products[0]?.id ?? "")
  );
  const [draft, setDraft] = useState<SolutionProductCaseStudyInput | null>(null);

  useEffect(() => {
    if (defaultCaseStudyIdParam) {
      const target = initialCaseStudies.find((cs) => cs.id === defaultCaseStudyIdParam);
      if (target) {
        setTargetProductId(target.productId);
        setEditingId(target.id);
        setDraft({ ...target });
        setActiveSection({ selector: ".cs-hero", label: "1. Hero Banner" });
        return;
      }
    }
    if (defaultNewParam === "1" && defaultProductParam) {
      const countForProduct = initialCaseStudies.filter(
        (cs) => cs.productId === defaultProductParam
      ).length;
      setTargetProductId(defaultProductParam);
      setEditingId("NEW");
      setDraft(buildDefaultCaseStudy(defaultProductParam, countForProduct));
      setActiveSection({ selector: ".cs-hero", label: "1. Hero Banner" });
    }
  }, [defaultCaseStudyIdParam, defaultNewParam, defaultProductParam, initialCaseStudies]);
  const [livePreviewOpen, setLivePreviewOpen] = useState(true);
  const [activeSection, setActiveSection] = useState<{ selector: string; label: string } | null>(
    null
  );
  const [openSections, setOpenSections] = useState<Record<number, boolean>>({});
  const toggleSection = (num: number) =>
    setOpenSections((prev) => ({ ...prev, [num]: !prev[num] }));
  const expandAll = () => setOpenSections({ 1: true, 2: true, 3: true, 4: true, 5: true });
  const collapseAll = () => setOpenSections({});
  const [mediaTarget, setMediaTarget] = useState<
    "imageUrl" | "executionImage1" | "executionImage2" | null
  >(null);
  const [feedback, setFeedback] = useState<{ message: string; type: "success" | "error" } | null>(
    null
  );

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setFeedback({ message, type });
    setTimeout(() => setFeedback(null), 3200);
  };

  const availableProducts = useMemo(
    () =>
      solutionFilter === "ALL"
        ? products
        : products.filter((p) => p.solutionPageId === solutionFilter),
    [products, solutionFilter]
  );

  const filteredList = useMemo(() => {
    return initialCaseStudies.filter((cs) => {
      if (solutionFilter !== "ALL" && cs.product.solutionPageId !== solutionFilter) return false;
      if (productFilter !== "ALL" && cs.productId !== productFilter) return false;
      return true;
    });
  }, [initialCaseStudies, productFilter, solutionFilter]);

  const startCreate = () => {
    const pid =
      productFilter !== "ALL" ? productFilter : availableProducts[0]?.id || products[0]?.id || "";
    const countForProduct = initialCaseStudies.filter((cs) => cs.productId === pid).length;
    setTargetProductId(pid);
    setEditingId("NEW");
    setDraft(buildDefaultCaseStudy(pid, countForProduct));
    setActiveSection({ selector: ".cs-hero", label: "1. Hero Banner" });
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    if (productFilter === "ALL") return;
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= filteredList.length) return;
    const reordered = [...filteredList];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    startTransition(async () => {
      try {
        await reorderCaseStudies(
          productFilter,
          reordered.map((item) => item.id)
        );
        showToast("Urutan Case Study diperbarui");
        router.refresh();
      } catch {
        showToast("Gagal mengubah urutan Case Study", "error");
      }
    });
  };

  const startEdit = (record: CaseStudyRecord) => {
    setTargetProductId(record.productId);
    setEditingId(record.id);
    setDraft({ ...record });
    setActiveSection({ selector: ".cs-hero", label: "1. Hero Banner" });
  };

  const handleSave = () => {
    if (!draft || !targetProductId) return;
    if (!draft.clientName.trim() || !draft.titleEn.trim()) {
      showToast("Nama Klien dan Judul EN wajib diisi", "error");
      return;
    }

    startTransition(async () => {
      try {
        if (editingId === "NEW") {
          await createCaseStudy(targetProductId, draft);
          showToast("Case Study baru berhasil dibuat");
        } else if (editingId) {
          await updateCaseStudy(editingId, targetProductId, draft);
          showToast("Case Study berhasil diperbarui");
        }
        setEditingId(null);
        setDraft(null);
        router.refresh();
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Gagal menyimpan Case Study", "error");
      }
    });
  };

  const handleDelete = (record: CaseStudyRecord) => {
    if (!confirm(`Hapus Case Study "${record.titleEn}"?`)) return;
    startTransition(async () => {
      try {
        await deleteCaseStudy(record.id);
        showToast("Case Study berhasil dihapus");
        router.refresh();
      } catch {
        showToast("Gagal menghapus Case Study", "error");
      }
    });
  };

  const selectedProductMeta = products.find((p) => p.id === targetProductId);
  const selectedSolutionMeta = solutions.find(
    (s) => s.id === selectedProductMeta?.solutionPageId
  );

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          className={`fixed right-6 top-6 z-50 flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium shadow-2xl ${
            feedback.type === "success" ? "bg-emerald-500 text-white" : "bg-rose-500 text-white"
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <Briefcase className="h-6 w-6 text-[#00b2be]" />
            Case Studies Manager
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Kelola halaman detail Case Study yang terhubung ke masing-masing Produk &amp; Solusi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {draft ? (
            <>
              <button
                type="button"
                onClick={() => setLivePreviewOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                  livePreviewOpen
                    ? "bg-[#00b2be] text-white"
                    : "border border-[#00b2be]/40 bg-[#00b2be]/15 text-[#00b2be]"
                }`}
              >
                {livePreviewOpen ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                {livePreviewOpen ? "Tutup Live Preview" : "Buka Live Preview"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setDraft(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-gray-300 hover:text-white"
              >
                <X className="h-4 w-4" />
                Kembali ke Daftar
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleSave}
                className="inline-flex items-center gap-2 rounded-xl bg-[#ffcf00] px-4 py-2 text-xs font-bold text-black hover:opacity-90 disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                {isPending ? "Menyimpan..." : "Simpan Case Study"}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={startCreate}
              className="inline-flex items-center gap-2 rounded-xl bg-[#ffcf00] px-4 py-2.5 text-sm font-bold text-black shadow-lg shadow-yellow-500/10 hover:scale-[1.02] transition-transform"
            >
              <Plus className="h-4 w-4 stroke-[3]" />
              Tambah Case Study
            </button>
          )}
        </div>
      </div>

      {/* LIST VIEW */}
      {!draft && (
        <>
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-zinc-900/80 p-4">
            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-400">Solusi:</span>
              <select
                value={solutionFilter}
                onChange={(e) => {
                  setSolutionFilter(e.target.value);
                  setProductFilter("ALL");
                }}
                className="rounded-xl border border-white/10 bg-black/50 px-3 py-1.5 text-xs text-white outline-none focus:border-[#00b2be]"
              >
                <option value="ALL">Semua Solusi</option>
                {solutions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.badgeText}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-400">Produk:</span>
              <select
                value={productFilter}
                onChange={(e) => setProductFilter(e.target.value)}
                className="rounded-xl border border-white/10 bg-black/50 px-3 py-1.5 text-xs text-white outline-none focus:border-[#00b2be]"
              >
                <option value="ALL">Semua Produk</option>
                {availableProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nameEn}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredList.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-zinc-900/40 p-12 text-center">
              <Briefcase className="mx-auto h-10 w-10 text-zinc-600 mb-3" />
              <h3 className="text-base font-semibold text-white">Belum ada Case Study</h3>
              <p className="mt-1 text-xs text-zinc-400">
                Tambahkan Case Study baru untuk menampilkan hasil kampanye nyata di halaman produk.
              </p>
              <button
                type="button"
                onClick={startCreate}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#00b2be] px-4 py-2 text-xs font-bold text-white"
              >
                <Plus className="h-3.5 w-3.5" /> Tambah Case Study
              </button>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredList.map((cs, index) => {
                const publicHref =
                  cs.slug && cs.product.slug
                    ? `/solutions/${cs.product.solutionPage.slug}/${cs.product.slug}/${cs.slug}`
                    : null;
                return (
                  <div
                    key={cs.id}
                    className="flex flex-col justify-between rounded-2xl border border-white/10 bg-zinc-900/90 overflow-hidden hover:border-[#00b2be]/40 transition-colors"
                  >
                    <div>
                      <div className="relative h-44 bg-black">
                        <img
                          src={cs.imageUrl}
                          alt={cs.titleEn}
                          className="h-full w-full object-cover opacity-85"
                        />
                        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                          <span className="rounded-full bg-black/75 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#00b2be] backdrop-blur">
                            {cs.product.solutionPage.badgeText}
                          </span>
                          <span className="rounded-full bg-black/75 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur">
                            {cs.product.nameEn}
                          </span>
                        </div>
                      </div>
                      <div className="p-4 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#ffcf00]">{cs.clientName}</span>
                          <span className="text-[11px] text-zinc-500">
                            {cs.location} • {cs.period}
                          </span>
                        </div>
                        <h3 className="font-bold text-white text-base">{cs.titleEn}</h3>
                        <p className="text-xs text-zinc-400 line-clamp-2">{cs.descriptionEn}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-white/10 px-4 py-3 bg-black/30">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(cs)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#00b2be] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#009aa5]"
                        >
                          <Edit2 className="h-3 w-3" /> Edit &amp; Live Preview
                        </button>
                        {publicHref && (
                          <a
                            href={publicHref}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-zinc-300 hover:text-white"
                            title="Buka Halaman Publik"
                          >
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                        {productFilter !== "ALL" && filteredList.length > 1 && (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={index === 0 || isPending}
                              onClick={() => handleMove(index, -1)}
                              className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-zinc-300 hover:text-white disabled:opacity-30"
                              title="Geser Naik"
                            >
                              <ArrowUp className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              disabled={index === filteredList.length - 1 || isPending}
                              onClick={() => handleMove(index, 1)}
                              className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-zinc-300 hover:text-white disabled:opacity-30"
                              title="Geser Turun"
                            >
                              <ArrowDown className="h-3 w-3" />
                            </button>
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDelete(cs)}
                        className="rounded-lg p-1.5 text-rose-400 hover:bg-rose-500/20"
                        title="Hapus"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* SPLIT-SCREEN EDITOR + LIVE PREVIEW */}
      {draft && (
        <div
          className={
            livePreviewOpen
              ? "grid gap-6 xl:grid-cols-[minmax(440px,0.9fr)_minmax(0,1.1fr)] items-start"
              : "space-y-4"
          }
        >
          {/* Left: 7 Numbered Sections */}
          <div className="space-y-4 rounded-2xl border border-white/10 bg-zinc-900 p-5">
            {/* Target Product Relation */}
            <div className="rounded-xl border border-[#00b2be]/30 bg-[#00b2be]/10 p-4 space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#00b2be]">
                Target Produk (Relasi Parent)
              </label>
              <select
                value={targetProductId}
                onChange={(e) => setTargetProductId(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-black/60 px-3 py-2 text-sm text-white outline-none focus:border-[#00b2be]"
              >
                {products.map((p) => {
                  const sol = solutions.find((s) => s.id === p.solutionPageId);
                  return (
                    <option key={p.id} value={p.id}>
                      {sol?.badgeText ?? "Solution"} → {p.nameEn}
                    </option>
                  );
                })}
              </select>
              <div className="grid gap-3 md:grid-cols-2">
                <InputField
                  label="Case Study Slug"
                  value={draft.slug ?? ""}
                  onChange={(v) => setDraft({ ...draft, slug: v })}
                  placeholder="tiktok-salingjaga"
                />
                <label className="flex items-center gap-2.5 self-end rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 text-xs text-white">
                  <input
                    type="checkbox"
                    checked={draft.isActive}
                    onChange={(e) => setDraft({ ...draft, isActive: e.target.checked })}
                    className="accent-[#00b2be]"
                  />
                  <span>Aktif ditampilkan</span>
                </label>
              </div>
            </div>

            <SectionBulkControls
              onExpandAll={expandAll}
              onCollapseAll={collapseAll}
              activeLabel={activeSection?.label}
            />

            {/* Section 1: Hero Banner */}
            <SectionBlock
              num={1}
              title="Hero Banner"
              isOpen={Boolean(openSections[1])}
              isActive={activeSection?.label.startsWith("1.")}
              onToggle={() => toggleSection(1)}
              onFocus={() => setActiveSection({ selector: ".cs-hero", label: "1. Hero Banner" })}
            >
              <PairInput
                label="Card Title"
                en={draft.titleEn}
                id={draft.titleId}
                onEn={(v) => setDraft({ ...draft, titleEn: v })}
                onId={(v) => setDraft({ ...draft, titleId: v })}
              />
              <PairInput
                label="Hero Headline (Baris 1 Putih)"
                en={draft.heroTitleEn ?? ""}
                id={draft.heroTitleId ?? ""}
                onEn={(v) => setDraft({ ...draft, heroTitleEn: v })}
                onId={(v) => setDraft({ ...draft, heroTitleId: v })}
              />
              <PairInput
                label="Hero Emphasis (Baris 2 Kuning)"
                en={draft.heroEmphasisEn ?? ""}
                id={draft.heroEmphasisId ?? ""}
                onEn={(v) => setDraft({ ...draft, heroEmphasisEn: v })}
                onId={(v) => setDraft({ ...draft, heroEmphasisId: v })}
              />
              <PairInput
                multiline
                label="Hero Subtitle / Ringkasan"
                en={draft.descriptionEn}
                id={draft.descriptionId}
                onEn={(v) => setDraft({ ...draft, descriptionEn: v })}
                onId={(v) => setDraft({ ...draft, descriptionId: v })}
              />
              <div className="space-y-2">
                <InputField
                  label="Hero Image URL"
                  value={draft.imageUrl}
                  onChange={(v) => setDraft({ ...draft, imageUrl: v })}
                />
                <button
                  type="button"
                  onClick={() => setMediaTarget("imageUrl")}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#00b2be]/40 bg-[#00b2be]/15 px-3 py-1.5 text-xs font-semibold text-[#00b2be] hover:bg-[#00b2be] hover:text-white"
                >
                  <ImageIcon className="h-3.5 w-3.5" /> Pilih dari Media Library
                </button>
              </div>
              <PairInput
                label="Primary CTA Label"
                en={draft.heroPrimaryCtaLabelEn ?? ""}
                id={draft.heroPrimaryCtaLabelId ?? ""}
                onEn={(v) => setDraft({ ...draft, heroPrimaryCtaLabelEn: v })}
                onId={(v) => setDraft({ ...draft, heroPrimaryCtaLabelId: v })}
              />
              <PairInput
                label="Secondary CTA Label"
                en={draft.heroSecondaryCtaLabelEn ?? ""}
                id={draft.heroSecondaryCtaLabelId ?? ""}
                onEn={(v) => setDraft({ ...draft, heroSecondaryCtaLabelEn: v })}
                onId={(v) => setDraft({ ...draft, heroSecondaryCtaLabelId: v })}
              />
            </SectionBlock>

            {/* Section 2: Metadata Strip */}
            <SectionBlock
              num={2}
              title="Campaign Metadata Strip"
              isOpen={Boolean(openSections[2])}
              isActive={activeSection?.label.startsWith("2.")}
              onToggle={() => toggleSection(2)}
              onFocus={() =>
                setActiveSection({ selector: ".cs-meta-strip", label: "2. Metadata Strip" })
              }
            >
              <div className="grid gap-3 md:grid-cols-3">
                <InputField
                  label="Brand / Client"
                  value={draft.clientName}
                  onChange={(v) => setDraft({ ...draft, clientName: v })}
                />
                <InputField
                  label="Location"
                  value={draft.location ?? ""}
                  onChange={(v) => setDraft({ ...draft, location: v })}
                />
                <InputField
                  label="Period"
                  value={draft.period ?? ""}
                  onChange={(v) => setDraft({ ...draft, period: v })}
                />
              </div>
            </SectionBlock>

            {/* Section 3: The Story */}
            <SectionBlock
              num={3}
              title="The Story (Challenge & Solution)"
              isOpen={Boolean(openSections[3])}
              isActive={activeSection?.label.startsWith("3.")}
              onToggle={() => toggleSection(3)}
              onFocus={() =>
                setActiveSection({ selector: ".cs-story-section", label: "3. The Story" })
              }
            >
              <PairInput
                label="Story Headline"
                en={draft.storyTitleEn ?? ""}
                id={draft.storyTitleId ?? ""}
                onEn={(v) => setDraft({ ...draft, storyTitleEn: v })}
                onId={(v) => setDraft({ ...draft, storyTitleId: v })}
              />
              <PairInput
                multiline
                label="Story Lead"
                en={draft.storyLeadEn ?? ""}
                id={draft.storyLeadId ?? ""}
                onEn={(v) => setDraft({ ...draft, storyLeadEn: v })}
                onId={(v) => setDraft({ ...draft, storyLeadId: v })}
              />
              <PairInput
                label="Challenge Title"
                en={draft.challengeTitleEn ?? ""}
                id={draft.challengeTitleId ?? ""}
                onEn={(v) => setDraft({ ...draft, challengeTitleEn: v })}
                onId={(v) => setDraft({ ...draft, challengeTitleId: v })}
              />
              <PairInput
                multiline
                label="Challenge Body"
                en={draft.challengeBodyEn ?? ""}
                id={draft.challengeBodyId ?? ""}
                onEn={(v) => setDraft({ ...draft, challengeBodyEn: v })}
                onId={(v) => setDraft({ ...draft, challengeBodyId: v })}
              />
              <PairInput
                label="Solution Title"
                en={draft.solutionTitleEn ?? ""}
                id={draft.solutionTitleId ?? ""}
                onEn={(v) => setDraft({ ...draft, solutionTitleEn: v })}
                onId={(v) => setDraft({ ...draft, solutionTitleId: v })}
              />
              <PairInput
                multiline
                label="Solution Body"
                en={draft.solutionBodyEn ?? ""}
                id={draft.solutionBodyId ?? ""}
                onEn={(v) => setDraft({ ...draft, solutionBodyEn: v })}
                onId={(v) => setDraft({ ...draft, solutionBodyId: v })}
              />
            </SectionBlock>

            {/* Section 4: The Execution */}
            <SectionBlock
              num={4}
              title="The Execution"
              isOpen={Boolean(openSections[4])}
              isActive={activeSection?.label.startsWith("4.")}
              onToggle={() => toggleSection(4)}
              onFocus={() =>
                setActiveSection({ selector: ".cs-execution-section", label: "4. The Execution" })
              }
            >
              <PairInput
                label="Execution Title"
                en={draft.executionTitleEn ?? ""}
                id={draft.executionTitleId ?? ""}
                onEn={(v) => setDraft({ ...draft, executionTitleEn: v })}
                onId={(v) => setDraft({ ...draft, executionTitleId: v })}
              />
              <PairInput
                multiline
                label="Execution Description"
                en={draft.executionDescEn ?? ""}
                id={draft.executionDescId ?? ""}
                onEn={(v) => setDraft({ ...draft, executionDescEn: v })}
                onId={(v) => setDraft({ ...draft, executionDescId: v })}
              />
              <div className="grid gap-3 md:grid-cols-2">
                <div className="space-y-2">
                  <InputField
                    label="Execution Image 1"
                    value={draft.executionImage1 ?? ""}
                    onChange={(v) => setDraft({ ...draft, executionImage1: v })}
                  />
                  <button
                    type="button"
                    onClick={() => setMediaTarget("executionImage1")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#00b2be]/40 bg-[#00b2be]/15 px-3 py-1.5 text-xs font-semibold text-[#00b2be] hover:bg-[#00b2be] hover:text-white"
                  >
                    <ImageIcon className="h-3.5 w-3.5" /> Media Library
                  </button>
                </div>
                <div className="space-y-2">
                  <InputField
                    label="Execution Image 2"
                    value={draft.executionImage2 ?? ""}
                    onChange={(v) => setDraft({ ...draft, executionImage2: v })}
                  />
                  <button
                    type="button"
                    onClick={() => setMediaTarget("executionImage2")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#00b2be]/40 bg-[#00b2be]/15 px-3 py-1.5 text-xs font-semibold text-[#00b2be] hover:bg-[#00b2be] hover:text-white"
                  >
                    <ImageIcon className="h-3.5 w-3.5" /> Media Library
                  </button>
                </div>
              </div>
              <PairInput
                label="Caption"
                en={draft.executionCaptionEn ?? ""}
                id={draft.executionCaptionId ?? ""}
                onEn={(v) => setDraft({ ...draft, executionCaptionEn: v })}
                onId={(v) => setDraft({ ...draft, executionCaptionId: v })}
              />
            </SectionBlock>

            {/* Section 5: Campaign Outcomes */}
            <SectionBlock
              num={5}
              title="Campaign Outcomes (Gated Insight)"
              isOpen={Boolean(openSections[5])}
              isActive={activeSection?.label.startsWith("5.")}
              onToggle={() => toggleSection(5)}
              onFocus={() =>
                setActiveSection({ selector: ".cs-outcomes-section", label: "5. Campaign Outcomes" })
              }
            >
              <PairInput
                label="Outcomes Title"
                en={draft.outcomesTitleEn ?? ""}
                id={draft.outcomesTitleId ?? ""}
                onEn={(v) => setDraft({ ...draft, outcomesTitleEn: v })}
                onId={(v) => setDraft({ ...draft, outcomesTitleId: v })}
              />
              <PairInput
                multiline
                label="Outcomes Description"
                en={draft.outcomesDescEn ?? ""}
                id={draft.outcomesDescId ?? ""}
                onEn={(v) => setDraft({ ...draft, outcomesDescEn: v })}
                onId={(v) => setDraft({ ...draft, outcomesDescId: v })}
              />
              <div className="grid gap-3 md:grid-cols-3">
                <InputField
                  label="Metric 1 Value"
                  value={draft.metric1Value ?? ""}
                  onChange={(v) => setDraft({ ...draft, metric1Value: v })}
                />
                <InputField
                  label="Metric 2 Value"
                  value={draft.metric2Value ?? ""}
                  onChange={(v) => setDraft({ ...draft, metric2Value: v })}
                />
                <InputField
                  label="Metric 3 Value"
                  value={draft.metric3Value ?? ""}
                  onChange={(v) => setDraft({ ...draft, metric3Value: v })}
                />
              </div>
              <PairInput
                label="Lock Gate Title"
                en={draft.lockTitleEn ?? ""}
                id={draft.lockTitleId ?? ""}
                onEn={(v) => setDraft({ ...draft, lockTitleEn: v })}
                onId={(v) => setDraft({ ...draft, lockTitleId: v })}
              />
              <PairInput
                multiline
                label="Lock Gate Description"
                en={draft.lockDescEn ?? ""}
                id={draft.lockDescId ?? ""}
                onEn={(v) => setDraft({ ...draft, lockDescEn: v })}
                onId={(v) => setDraft({ ...draft, lockDescId: v })}
              />
              <PairInput
                label="Lock CTA Button"
                en={draft.lockCtaLabelEn ?? ""}
                id={draft.lockCtaLabelId ?? ""}
                onEn={(v) => setDraft({ ...draft, lockCtaLabelEn: v })}
                onId={(v) => setDraft({ ...draft, lockCtaLabelId: v })}
              />
              <PairInput
                label="SEO Meta Title (Opsional)"
                en={draft.seoTitleEn ?? ""}
                id={draft.seoTitleId ?? ""}
                onEn={(v) => setDraft({ ...draft, seoTitleEn: v })}
                onId={(v) => setDraft({ ...draft, seoTitleId: v })}
              />
              <PairInput
                multiline
                label="SEO Meta Description (Opsional)"
                en={draft.seoDescriptionEn ?? ""}
                id={draft.seoDescriptionId ?? ""}
                onEn={(v) => setDraft({ ...draft, seoDescriptionEn: v })}
                onId={(v) => setDraft({ ...draft, seoDescriptionId: v })}
              />
            </SectionBlock>
          </div>

          {/* Right: Live Preview */}
          {livePreviewOpen && (
            <CaseStudyLivePreview
              caseStudy={draft}
              solutionBadge={selectedSolutionMeta?.badgeText ?? "SOLUTION"}
              solutionSlug={selectedSolutionMeta?.slug ?? "the-movement"}
              productName={selectedProductMeta?.nameEn ?? "Mobile LED"}
              productSlug={selectedProductMeta?.slug ?? "mobile-led"}
              activeSectionSelector={activeSection?.selector}
              activeSectionLabel={activeSection?.label}
            />
          )}
        </div>
      )}

      <MediaPickerModal
        isOpen={mediaTarget !== null}
        onClose={() => setMediaTarget(null)}
        onSelect={(url) => {
          if (draft && mediaTarget) {
            setDraft({ ...draft, [mediaTarget]: url });
          }
          setMediaTarget(null);
        }}
        title="Pilih Gambar Case Study"
      />
    </div>
  );
}

function SectionBlock({
  num,
  title,
  isOpen,
  isActive,
  onToggle,
  onFocus,
  children,
}: {
  num: number;
  title: string;
  isOpen: boolean;
  isActive?: boolean;
  onToggle: () => void;
  onFocus: () => void;
  children: React.ReactNode;
}) {
  return (
    <CollapsibleSection
      number={num}
      title={title}
      isOpen={isOpen}
      isActive={isActive}
      onToggle={onToggle}
      onFocusSection={onFocus}
    >
      {children}
    </CollapsibleSection>
  );
}

function InputField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block space-y-1">
      <span className="text-xs font-medium text-gray-300">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white outline-none focus:border-[#00b2be]"
      />
    </label>
  );
}

function PairInput({
  label,
  en,
  id,
  onEn,
  onId,
  multiline = false,
}: {
  label: string;
  en: string;
  id: string;
  onEn: (v: string) => void;
  onId: (v: string) => void;
  multiline?: boolean;
}) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <label className="block space-y-1">
        <span className="text-xs font-medium text-gray-300">{label} — EN</span>
        {multiline ? (
          <textarea
            rows={3}
            value={en}
            onChange={(e) => onEn(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white outline-none focus:border-[#00b2be]"
          />
        ) : (
          <input
            value={en}
            onChange={(e) => onEn(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white outline-none focus:border-[#00b2be]"
          />
        )}
      </label>
      <label className="block space-y-1">
        <span className="text-xs font-medium text-gray-300">{label} — ID</span>
        {multiline ? (
          <textarea
            rows={3}
            value={id}
            onChange={(e) => onId(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white outline-none focus:border-[#00b2be]"
          />
        ) : (
          <input
            value={id}
            onChange={(e) => onId(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white outline-none focus:border-[#00b2be]"
          />
        )}
      </label>
    </div>
  );
}
