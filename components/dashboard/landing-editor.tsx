"use client";

import { useEffect, useState, useRef } from "react";
import {
    Save,
    ExternalLink,
    CheckCircle2,
    AlertCircle,
    Plus,
    Trash2,
    Upload,
    Sparkles,
    BarChart3,
    ScrollText,
    Layers,
    Loader2,
    Image as ImageIcon,
    Eye,
    EyeOff,
    Monitor,
    Smartphone,
} from "lucide-react";
import "@/styles/pages/landing-hero.css";
import "@/styles/pages/solution-page.css";
import { HeroSection } from "@/components/public/HeroSection";
import { ConnectionLayers } from "@/components/public/ConnectionLayers";
import { MilestonesSection, type MilestoneNode } from "@/components/public/MilestonesSection";
import { SolutionFinderSection, type QuizQuestionItem } from "@/components/public/SolutionFinderSection";
import { ContactCtaSection, type ContactCtaData } from "@/components/public/ContactCtaSection";
import {
    updateLandingHero,
    updateSiteMetrics,
    updateMarqueeTickers,
    updateConnectionLayers,
    updateLandingMilestones,
    updateLandingQuiz,
    updateQuizResultsConfig,
    updateLandingContactCta,
    updateLandingSectionHeaders,
} from "@/app/actions/landing";
import {
    DEFAULT_QUIZ_RESULTS,
    SOLUTION_RESULT_KEYS,
    type QuizResultsConfigMap,
    type SolutionResultKey,
} from "@/lib/quiz-results-defaults";
import {
    defaultLandingSectionHeaders,
    type LandingSectionHeaderData,
} from "@/lib/landing-section-defaults";
import { uploadImage } from "@/app/actions/upload";
import { useImageEditor } from "@/components/dashboard/image-editor-provider";
import { MediaPickerModal } from "@/components/dashboard/media-picker-modal";
import { CollapsibleSection, SectionBulkControls } from "@/components/dashboard/collapsible-section";
import { FontPresetSelect } from "@/components/dashboard/font-preset-select";
import type { TypographyPresetItem } from "@/lib/typography-defaults";

interface LandingHeroProps {
    id: string;
    tagline: string;
    heroImage: string;
    headlineEn: string;
    headlineId: string;
    leadEn: string;
    leadId: string;
    seoTitleEn?: string;
    seoTitleId?: string;
    seoDescriptionEn?: string;
    seoDescriptionId?: string;
    headlineFontId?: string | null;
    leadFontId?: string | null;
}

interface SiteMetricProps {
    id?: string;
    targetNumber: number;
    suffix: string;
    formatComma: boolean;
    highlightEn: string;
    labelEn: string;
    highlightId: string;
    labelId: string;
    order: number;
}

interface MarqueeTickerProps {
    id?: string;
    productType: string;
    locationName: string;
    impressions: string;
    order: number;
    isActive: boolean;
}

interface ConnectionLayerProps {
    id?: string;
    tabKey: string;
    badgeText: string;
    titleEn: string;
    titleId: string;
    descEn: string;
    descId: string;
    imageUrl: string;
    order: number;
    solutionPageId?: string | null;
}

interface SolutionOption {
    id: string;
    slug: string;
    badgeText: string;
    published: boolean;
}

interface LandingEditorProps {
    initialHero: LandingHeroProps | null;
    initialMetrics: SiteMetricProps[];
    initialTickers: MarqueeTickerProps[];
    initialLayers: ConnectionLayerProps[];
    initialMilestones?: MilestoneNode[];
    initialQuiz?: QuizQuestionItem[];
    initialQuizResults?: QuizResultsConfigMap;
    initialContactCta?: ContactCtaData | null;
    initialSectionHeaders?: LandingSectionHeaderData[];
    solutions?: SolutionOption[];
    typographyPresets?: TypographyPresetItem[];
}

export function LandingEditor({
    initialHero,
    initialMetrics,
    initialTickers,
    initialLayers,
    initialMilestones = [],
    initialQuiz = [],
    initialQuizResults = DEFAULT_QUIZ_RESULTS,
    initialContactCta = null,
    initialSectionHeaders = [],
    solutions = [],
    typographyPresets = [],
}: LandingEditorProps) {
    const { editImage } = useImageEditor();
    const [mediaPickerTarget, setMediaPickerTarget] = useState<{ type: "hero" } | { type: "layer"; index: number } | { type: "milestone"; index: number } | null>(null);
    const [livePreviewOpen, setLivePreviewOpen] = useState(true);
    const [previewLocale, setPreviewLocale] = useState<"en" | "id">("en");
    const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");
    const [previewScale, setPreviewScale] = useState<number>(0.6);
    const [activeSection, setActiveSection] = useState<{ selector: string; label: string }>({
        selector: "#hero",
        label: "1. Hero Section",
    });
    const [openSections, setOpenSections] = useState<Record<number, boolean>>({});
    const toggleSection = (num: number) =>
        setOpenSections((prev) => ({ ...prev, [num]: !prev[num] }));
    const expandAll = () =>
        setOpenSections({ 1: true, 2: true, 3: true, 4: true, 5: true });
    const collapseAll = () => setOpenSections({});
    const focusSection = (selector: string, label: string) =>
        setActiveSection((prev) => (prev.selector === selector ? prev : { selector, label }));
    const previewScrollRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (!livePreviewOpen || !previewScrollRef.current) return;
        const container = previewScrollRef.current;
        const target = container.querySelector(activeSection.selector);
        if (target instanceof HTMLElement) {
            const containerRect = container.getBoundingClientRect();
            const targetRect = target.getBoundingClientRect();
            const nextTop = container.scrollTop + (targetRect.top - containerRect.top) - 12;
            container.scrollTo({ top: Math.max(0, nextTop), behavior: "smooth" });
        }
    }, [activeSection.selector, livePreviewOpen]);

    // Form States
    const [hero, setHero] = useState<LandingHeroProps>(
        initialHero || {
            id: "default",
            tagline: "INSIDE OUT OF HOME",
            heroImage: "/assets/media/aset-3d-hero.webp",
            headlineEn: "Connecting Brands with Audiences Since 1999.",
            headlineId: "Menghubungkan Brand dengan Audiens Sejak 1999.",
            leadEn: "The consumer journey is never confined to a single location. MING is here to bridge every touchpoint, ensuring your brand remains relevant, visible, and connected every step of the way.",
            leadId: "Perjalanan konsumen tidak pernah terbatas di satu lokasi. MING hadir menjembatani setiap titik temu, memastikan brand Anda tetap relevan, terlihat, dan terhubung di setiap langkah.",
        }
    );

    const [metrics, setMetrics] = useState<SiteMetricProps[]>(
        initialMetrics.length > 0
            ? initialMetrics
            : [
                  { targetNumber: 25, suffix: "+", formatComma: false, highlightEn: "OOH", labelEn: "Years of OOH experience", highlightId: "OOH", labelId: "Tahun pengalaman OOH", order: 0 },
                  { targetNumber: 50, suffix: "M", formatComma: false, highlightEn: "Impressions", labelEn: "Monthly Impressions", highlightId: "Impresi", labelId: "Impresi Bulanan", order: 1 },
                  { targetNumber: 12000, suffix: "+", formatComma: true, highlightEn: "Nationwide", labelEn: "OOH spots Nationwide", highlightId: "Nasional", labelId: "Titik OOH Nasional", order: 2 },
                  { targetNumber: 250, suffix: "+", formatComma: false, highlightEn: "across Indonesia", labelEn: "Mall media across Indonesia", highlightId: "di Indonesia", labelId: "Mall di seluruh Indonesia", order: 3 },
              ]
    );

    const [tickers, setTickers] = useState<MarqueeTickerProps[]>(
        initialTickers.length > 0
            ? initialTickers
            : [
                  { productType: "LED Screen", locationName: "23 Paskal, Bandung", impressions: "1,107,250 impressions/mo", order: 0, isActive: true },
                  { productType: "Digital Totem", locationName: "Kuningan City Mall", impressions: "2,870,139 impressions/mo", order: 1, isActive: true },
              ]
    );

    const [layers, setLayers] = useState<ConnectionLayerProps[]>(
        initialLayers.length > 0
            ? initialLayers
            : [
                  { tabKey: "the-brain", badgeText: "THE BRAIN", titleEn: "OOH Measurement", titleId: "Pengukuran OOH", descEn: "Measure and optimize your campaigns with verified audience data.", descId: "Ukur dan optimalkan kampanye Anda dengan data audiens terverifikasi.", imageUrl: "/assets/media/eco-the-brain.webp", order: 0 },
                  { tabKey: "the-movement", badgeText: "THE MOVEMENT", titleEn: "Mobile Ads", titleId: "Iklan Bergerak", descEn: "Dynamic mobile media taking your brand directly to prime audience paths.", descId: "Media bergerak dinamis yang membawa brand Anda langsung ke jalur audiens utama.", imageUrl: "/assets/media/eco-the-movement.webp", order: 1 },
                  { tabKey: "the-inside", badgeText: "THE INSIDE", titleEn: "Premium Mall Inventory", titleId: "Inventory Mall Premium", descEn: "High-impact visual dominance within Indonesia's premier shopping destinations.", descId: "Dominasi visual berdampak tinggi di pusat perbelanjaan terkemuka Indonesia.", imageUrl: "/assets/media/eco-the-inside.webp", order: 2 },
                  { tabKey: "the-roadside", badgeText: "THE ROADSIDE", titleEn: "Roadside OOH & DOOH", titleId: "Roadside OOH & DOOH", descEn: "Unmissable city-scale presence across key thoroughfares and urban arteries.", descId: "Visibilitas skala kota yang tak terlewatkan di koridor arteri tersibuk.", imageUrl: "/assets/media/eco-the-roadside.webp", order: 3 },
                  { tabKey: "the-experience", badgeText: "THE EXPERIENCE", titleEn: "Experiential & Activation", titleId: "Aktivasi & Pengalaman Brand", descEn: "Bespoke brand activations transforming physical spaces into unforgettable moments.", descId: "Interaksi langsung yang mengubah persepsi brand konsumen secara nyata.", imageUrl: "/assets/media/eco-the-experience.webp", order: 4 },
              ]
    );

    const [milestones, setMilestones] = useState<MilestoneNode[]>(initialMilestones);
    const [quizQuestions, setQuizQuestions] = useState<QuizQuestionItem[]>(initialQuiz);
    const [quizResults, setQuizResults] = useState<QuizResultsConfigMap>(initialQuizResults);
    const [activeResultTab, setActiveResultTab] = useState<SolutionResultKey>("the-inside");
    const [contactCta, setContactCta] = useState<ContactCtaData>({
        titleEn: initialContactCta?.titleEn || "Your city,",
        titleId: initialContactCta?.titleId || "Kota Anda,",
        emphasisEn: initialContactCta?.emphasisEn || "our stage.",
        emphasisId: initialContactCta?.emphasisId || "panggung kami.",
        descEn:
            initialContactCta?.descEn ||
            "Tell us about your brand and campaign goals – our team will put together the best mix of OOH, DOOH, and mobile ads to reach them.",
        descId:
            initialContactCta?.descId ||
            "Ceritakan tujuan brand dan kampanye Anda – tim kami akan menyusun kombinasi OOH, DOOH, dan iklan bergerak terbaik untuk menjangkaunya.",
        buttonLabelEn: initialContactCta?.buttonLabelEn || "Request a Proposal >",
        buttonLabelId: initialContactCta?.buttonLabelId || "Minta Proposal >",
        buttonHref: initialContactCta?.buttonHref || "#solution-finder",
    });

    const initialHeaderById = new Map(initialSectionHeaders.map((h) => [h.id, h]));
    const [sectionHeaders, setSectionHeaders] = useState<
        Record<"layers" | "milestones" | "quiz" | "testimonials", LandingSectionHeaderData>
    >({
        layers: initialHeaderById.get("layers") ?? defaultLandingSectionHeaders.layers,
        milestones: initialHeaderById.get("milestones") ?? defaultLandingSectionHeaders.milestones,
        quiz: initialHeaderById.get("quiz") ?? defaultLandingSectionHeaders.quiz,
        testimonials: initialHeaderById.get("testimonials") ?? defaultLandingSectionHeaders.testimonials,
    });
    const updateSectionHeader = (
        key: "layers" | "milestones" | "quiz" | "testimonials",
        field: keyof LandingSectionHeaderData,
        value: string
    ) => {
        setSectionHeaders((prev) => ({
            ...prev,
            [key]: { ...prev[key], [field]: value },
        }));
    };

    const [saving, setSaving] = useState(false);
    const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
    const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);
    const [uploadingHeroImage, setUploadingHeroImage] = useState(false);

    const handleSaveAll = async (openSite = false) => {
        setSaving(true);
        setFeedback(null);

        try {
            // 1. Update Hero
            const resHero = await updateLandingHero({
                tagline: hero.tagline,
                heroImage: hero.heroImage,
                headlineEn: hero.headlineEn,
                headlineId: hero.headlineId,
                leadEn: hero.leadEn,
                leadId: hero.leadId,
                seoTitleEn: hero.seoTitleEn,
                seoTitleId: hero.seoTitleId,
                seoDescriptionEn: hero.seoDescriptionEn,
                seoDescriptionId: hero.seoDescriptionId,
                headlineFontId: hero.headlineFontId ?? null,
                leadFontId: hero.leadFontId ?? null,
            });

            if (!resHero.success) throw new Error(resHero.error || "Gagal menyimpan Hero");

            // 2. Update Metrics
            const resMetrics = await updateSiteMetrics(metrics);
            if (!resMetrics.success) throw new Error("Gagal menyimpan angka metrik");

            // 3. Update Tickers
            const resTickers = await updateMarqueeTickers(tickers);
            if (!resTickers.success) throw new Error("Gagal menyimpan running ticker");

            // 4. Update Layers
            const resLayers = await updateConnectionLayers(layers);
            if (!resLayers.success) throw new Error("Gagal menyimpan connection layers");

            // 5. Update Milestones
            const resMilestones = await updateLandingMilestones(milestones);
            if (!resMilestones.success) throw new Error("Gagal menyimpan milestones");

            // 6. Update Quiz & Quiz Result Cards
            const resQuiz = await updateLandingQuiz(quizQuestions);
            if (!resQuiz.success) throw new Error("Gagal menyimpan Find Your Best Quiz");

            const resQuizResults = await updateQuizResultsConfig(JSON.stringify(quizResults));
            if (!resQuizResults.success) throw new Error("Gagal menyimpan Kartu Hasil Rekomendasi Quiz");

            // 7. Update Contact CTA
            const resCta = await updateLandingContactCta({
                titleEn: contactCta.titleEn || "",
                titleId: contactCta.titleId || "",
                emphasisEn: contactCta.emphasisEn || "",
                emphasisId: contactCta.emphasisId || "",
                descEn: contactCta.descEn || "",
                descId: contactCta.descId || "",
                buttonLabelEn: contactCta.buttonLabelEn || "",
                buttonLabelId: contactCta.buttonLabelId || "",
                buttonHref: contactCta.buttonHref || "#solution-finder",
            });
            if (!resCta.success) throw new Error("Gagal menyimpan Contact CTA");

            // 8. Update Section Headers
            const resHeaders = await updateLandingSectionHeaders([
                sectionHeaders.layers,
                sectionHeaders.milestones,
                sectionHeaders.quiz,
                sectionHeaders.testimonials,
            ]);
            if (!resHeaders.success) throw new Error("Gagal menyimpan header section");

            setFeedback({
                type: "success",
                message: "Semua perubahan berhasil disimpan dan website publik telah diperbarui!",
            });

            if (openSite) {
                window.open("/", "_blank");
            }
        } catch (err: any) {
            setFeedback({
                type: "error",
                message: err.message || "Terjadi kesalahan saat menyimpan data.",
            });
        } finally {
            setSaving(false);
        }
    };

    // Metric Helpers
    const updateMetricItem = (index: number, field: keyof SiteMetricProps, val: any) => {
        const next = [...metrics];
        next[index] = { ...next[index], [field]: val };
        setMetrics(next);
    };

    // Ticker Helpers
    const addTickerRow = () => {
        setTickers([
            ...tickers,
            {
                productType: "New Format",
                locationName: "New Location",
                impressions: "1,000,000 impressions/mo",
                order: tickers.length,
                isActive: true,
            },
        ]);
    };

    const updateTickerItem = (index: number, field: keyof MarqueeTickerProps, val: any) => {
        const next = [...tickers];
        next[index] = { ...next[index], [field]: val };
        setTickers(next);
    };

    const removeTickerRow = (index: number) => {
        setTickers(tickers.filter((_, i) => i !== index));
    };

    // Layer Helpers
    const updateLayerItem = (index: number, field: keyof ConnectionLayerProps, val: any) => {
        const next = [...layers];
        next[index] = { ...next[index], [field]: val };
        setLayers(next);
    };

    const handleLayerImageUpload = async (index: number, file: File) => {
        if (!file) return;
        const edited = await editImage(file);
        if (!edited) return;
        setUploadingIndex(index);
        const formData = new FormData();
        formData.append("file", edited.file);
        if (edited.customName) {
            formData.append("customName", edited.customName);
        }

        try {
            const url = await uploadImage(formData);
            updateLayerItem(index, "imageUrl", url);
        } catch (e) {
            alert("Gagal mengupload gambar. Pastikan format JPG, PNG, atau WebP.");
        } finally {
            setUploadingIndex(null);
        }
    };

    const handleHeroImageUpload = async (file: File) => {
        if (!file) return;
        const edited = await editImage(file, { defaultCustomName: "landing-hero-visual" });
        if (!edited) return;
        setUploadingHeroImage(true);
        const formData = new FormData();
        formData.append("file", edited.file);
        formData.append("customName", edited.customName || "landing-hero-visual");

        try {
            const url = await uploadImage(formData);
            setHero((current) => ({ ...current, heroImage: url }));
        } catch (error) {
            setFeedback({
                type: "error",
                message: error instanceof Error ? error.message : "Gagal mengunggah gambar hero.",
            });
        } finally {
            setUploadingHeroImage(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Top Bar Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-zinc-900 border border-white/10 p-6 rounded-2xl shadow-xl">
                <div>
                    <div className="flex items-center gap-2 text-brand text-xs font-semibold uppercase tracking-wider mb-1">
                        <Sparkles className="w-4 h-4" />
                        <span>CMS Marketing Editor (No-Code)</span>
                    </div>
                    <h1 className="text-2xl font-bold text-white tracking-tight">Editor Landing Page</h1>
                    <p className="text-gray-400 text-sm mt-1">
                        Ubah teks, angka pencapaian, dan gambar pilar landing page dengan mudah. Semua foto otomatis dikompres ke WebP.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <button
                        type="button"
                        onClick={() => setLivePreviewOpen((prev) => !prev)}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                            livePreviewOpen
                                ? "border-[#00b2be] bg-[#00b2be]/15 text-[#00b2be]"
                                : "border-white/15 bg-white/5 text-gray-300 hover:text-white"
                        }`}
                    >
                        {livePreviewOpen ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        <span>{livePreviewOpen ? "Tutup Live Preview" : "Live Preview"}</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => handleSaveAll(true)}
                        disabled={saving}
                        className="flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/15 text-white font-medium text-sm rounded-xl border border-white/15 transition-all shadow-sm active:scale-95 disabled:opacity-50"
                    >
                        <ExternalLink className="w-4 h-4" />
                        <span>Simpan &amp; Buka Web ↗</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => handleSaveAll(false)}
                        disabled={saving}
                        className="flex items-center gap-2 px-5 py-2.5 bg-brand hover:bg-brand/90 text-black font-semibold text-sm rounded-xl transition-all shadow-md active:scale-95 disabled:opacity-50"
                    >
                        {saving ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                <span>Menyimpan...</span>
                            </>
                        ) : (
                            <>
                                <Save className="w-4 h-4" />
                                <span>Simpan Perubahan</span>
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Notification Alert */}
            {feedback && (
                <div
                    className={`p-4 rounded-xl flex items-center gap-3 text-sm font-medium border ${
                        feedback.type === "success"
                            ? "bg-emerald-950/60 text-emerald-300 border-emerald-800/60"
                            : "bg-red-950/60 text-red-300 border-red-800/60"
                    }`}
                >
                    {feedback.type === "success" ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    ) : (
                        <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
                    )}
                    <span>{feedback.message}</span>
                </div>
            )}

            <div
                className={
                    livePreviewOpen
                        ? "grid gap-6 xl:grid-cols-[minmax(440px,0.9fr)_minmax(0,1.1fr)] items-start"
                        : "space-y-6"
                }
            >
            <div className="space-y-4 min-w-0">
            <SectionBulkControls
                onExpandAll={expandAll}
                onCollapseAll={collapseAll}
                activeLabel={activeSection.label}
            />
            {/* Section 1: Hero Section */}
            <CollapsibleSection
                number={1}
                title="Hero Section"
                description="Konten teks hero, visual 3D, 4 angka statistik pencapaian, dan running ticker pita bawah."
                isOpen={Boolean(openSections[1])}
                isActive={activeSection.selector === "#hero"}
                onToggle={() => toggleSection(1)}
                onFocusSection={() => focusSection("#hero", "1. Hero Section")}
            >
                <div className="text-xs font-bold uppercase tracking-wider text-[#00b2be]">
                    1A. Konten Teks &amp; Visual 3D Hero
                </div>

                    <div className="space-y-4">
                        <div className="rounded-xl border border-white/10 bg-black/30 p-4 space-y-3">
                            <div>
                                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
                                    Visual 3D Hero
                                </label>
                                <p className="text-xs text-gray-500">
                                    Gambar ini tampil di sisi kanan hero landing page dengan komposisi visual yang ada.
                                </p>
                            </div>

                            <div className="flex flex-col sm:flex-row items-start gap-4">
                                <div className="relative h-24 w-40 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-white">
                                    <img src={hero.heroImage} alt="Preview visual 3D hero" className="h-full w-full object-contain" />
                                </div>
                                <div className="w-full space-y-2">
                                    <input
                                        type="text"
                                        value={hero.heroImage}
                                        onChange={(e) => setHero({ ...hero, heroImage: e.target.value })}
                                        placeholder="/uploads/landing-hero-visual.webp atau URL gambar"
                                        className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 text-white text-xs font-mono focus:border-brand focus:outline-none"
                                    />
                                    <div className="flex flex-wrap items-center gap-2">
                                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-xs font-medium text-white transition-all hover:bg-white/15">
                                            <Upload className="h-3.5 w-3.5" />
                                            <span>{uploadingHeroImage ? "Mengunggah..." : "Upload Visual Hero"}</span>
                                            <input
                                                type="file"
                                                accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
                                                className="hidden"
                                                disabled={uploadingHeroImage}
                                                onChange={(e) => {
                                                    const file = e.target.files?.[0];
                                                    if (file) handleHeroImageUpload(file);
                                                }}
                                            />
                                        </label>
                                        <button
                                            type="button"
                                            onClick={() => setMediaPickerTarget({ type: "hero" })}
                                            className="inline-flex items-center gap-2 rounded-lg border border-[#00b2be]/40 bg-[#00b2be]/15 px-3 py-2 text-xs font-semibold text-[#00b2be] transition-all hover:bg-[#00b2be] hover:text-white"
                                        >
                                            <ImageIcon className="h-3.5 w-3.5" />
                                            <span>Pilih dari Media Library</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
                                Display Typography
                            </label>
                            <input
                                type="text"
                                value={hero.tagline || ""}
                                onChange={(e) => setHero({ ...hero, tagline: e.target.value })}
                                placeholder="INSIDE OUT OF HOME"
                                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:border-brand focus:outline-none"
                            />
                            <p className="text-xs text-gray-500 mt-1">
                                Default: <strong>INSIDE OUT OF HOME</strong>. Otomatis terbagi menjadi 3 baris (atau pisahkan manual dengan tanda <code>|</code>, misal: <code>INSIDE | OUT | OF HOME</code>).
                            </p>
                        </div>

                        {/* Side by side Headline (EN Left, ID Right) */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold text-blue-400 uppercase tracking-wider mb-1.5">
                                    Headline (English)
                                </label>
                                <textarea
                                    rows={2}
                                    value={hero.headlineEn || ""}
                                    onChange={(e) => setHero({ ...hero, headlineEn: e.target.value })}
                                    className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-white text-sm focus:border-brand focus:outline-none"
                                    placeholder="Connecting Brands with Audiences Since 1999."
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-brand uppercase tracking-wider mb-1.5">
                                    Judul Utama (Bahasa Indonesia)
                                </label>
                                <textarea
                                    rows={2}
                                    value={hero.headlineId || ""}
                                    onChange={(e) => setHero({ ...hero, headlineId: e.target.value })}
                                    className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-white text-sm focus:border-brand focus:outline-none"
                                    placeholder="Menghubungkan Brand dengan Audiens Sejak 1999."
                                />
                            </div>
                        </div>

                        {/* Side by side Lead Description (EN Left, ID Right) */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold text-blue-400 uppercase tracking-wider mb-1.5">
                                    Lead Description (English)
                                </label>
                                <textarea
                                    rows={4}
                                    value={hero.leadEn || ""}
                                    onChange={(e) => setHero({ ...hero, leadEn: e.target.value })}
                                    className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-white text-sm focus:border-brand focus:outline-none leading-relaxed"
                                    placeholder="The consumer journey is never confined to a single location..."
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-brand uppercase tracking-wider mb-1.5">
                                    Deskripsi Ringkas (Bahasa Indonesia)
                                </label>
                                <textarea
                                    rows={4}
                                    value={hero.leadId || ""}
                                    onChange={(e) => setHero({ ...hero, leadId: e.target.value })}
                                    className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-white text-sm focus:border-brand focus:outline-none leading-relaxed"
                                    placeholder="Perjalanan konsumen tidak pernah terbatas di satu lokasi..."
                                />
                            </div>
                        </div>

                        {/* Font Presets for Hero */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FontPresetSelect
                                label="Font Judul Utama (Headline)"
                                value={hero.headlineFontId}
                                defaultCode="3xl"
                                presets={typographyPresets}
                                onChange={(val) => setHero({ ...hero, headlineFontId: val })}
                            />
                            <FontPresetSelect
                                label="Font Deskripsi Ringkas (Lead)"
                                value={hero.leadFontId}
                                defaultCode="lg"
                                presets={typographyPresets}
                                onChange={(val) => setHero({ ...hero, leadFontId: val })}
                            />
                        </div>

                        {/* SEO Meta Title & Meta Description for Landing Page */}
                        <div className="border-t border-white/10 pt-4 space-y-3">
                            <div className="text-xs font-bold uppercase tracking-wider text-gray-300">
                                SEO Meta Tags (Halaman Utama /)
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-blue-400 uppercase tracking-wider mb-1.5">
                                        SEO Meta Title (EN)
                                    </label>
                                    <input
                                        type="text"
                                        value={hero.seoTitleEn || ""}
                                        onChange={(e) => setHero({ ...hero, seoTitleEn: e.target.value })}
                                        className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:border-brand focus:outline-none"
                                        placeholder="MING Media Promotion — Inside Out Of Home"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-brand uppercase tracking-wider mb-1.5">
                                        SEO Meta Title (ID)
                                    </label>
                                    <input
                                        type="text"
                                        value={hero.seoTitleId || ""}
                                        onChange={(e) => setHero({ ...hero, seoTitleId: e.target.value })}
                                        className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:border-brand focus:outline-none"
                                        placeholder="MING Media Promotion — Inside Out Of Home"
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-blue-400 uppercase tracking-wider mb-1.5">
                                        SEO Meta Description (EN)
                                    </label>
                                    <textarea
                                        rows={2}
                                        value={hero.seoDescriptionEn || ""}
                                        onChange={(e) => setHero({ ...hero, seoDescriptionEn: e.target.value })}
                                        className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-white text-sm focus:border-brand focus:outline-none"
                                        placeholder="Indonesia's integrated OOH, DOOH, transit..."
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-brand uppercase tracking-wider mb-1.5">
                                        SEO Meta Description (ID)
                                    </label>
                                    <textarea
                                        rows={2}
                                        value={hero.seoDescriptionId || ""}
                                        onChange={(e) => setHero({ ...hero, seoDescriptionId: e.target.value })}
                                        className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-white text-sm focus:border-brand focus:outline-none"
                                        placeholder="Ekosistem media luar ruang (OOH), DOOH, transit..."
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 1B. 4 Angka Metrik */}
                    <div className="border-t border-white/10 pt-5 space-y-4">
                        <div>
                            <div className="text-xs font-bold uppercase tracking-wider text-[#00b2be]">
                                1B. 4 Angka Statistik Pencapaian
                            </div>
                            <p className="text-xs text-gray-400 mt-0.5">
                                Angka-angka ini akan beranimasi menghitung naik saat pengunjung membuka halaman hero.
                            </p>
                        </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {metrics.map((m, idx) => (
                            <div key={idx} className="bg-black/40 border border-white/10 rounded-xl p-5 space-y-4">
                                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                                    <span className="text-xs font-bold text-brand uppercase">
                                        Kolom Metrik #{idx + 1}
                                    </span>
                                    <span className="text-lg font-mono font-bold text-white">
                                        {m.targetNumber.toLocaleString()}
                                        {m.suffix}
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs text-gray-400 mb-1">Target Angka</label>
                                        <input
                                            type="number"
                                            value={m.targetNumber}
                                            onChange={(e) => updateMetricItem(idx, "targetNumber", Number(e.target.value))}
                                            className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:border-brand focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-400 mb-1">Akhiran Simbol (+ / M)</label>
                                        <input
                                            type="text"
                                            value={m.suffix || ""}
                                            onChange={(e) => updateMetricItem(idx, "suffix", e.target.value)}
                                            className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:border-brand focus:outline-none"
                                            placeholder="+, M, dll"
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        id={`comma-${idx}`}
                                        checked={m.formatComma}
                                        onChange={(e) => updateMetricItem(idx, "formatComma", e.target.checked)}
                                        className="rounded border-white/20 text-brand focus:ring-0"
                                    />
                                    <label htmlFor={`comma-${idx}`} className="text-xs text-gray-300">
                                        Gunakan format koma pemisah ribuan (contoh: 12,000+)
                                    </label>
                                </div>

                                <div className="grid grid-cols-2 gap-3 pt-1">
                                    <div>
                                        <label className="block text-xs text-gray-400 mb-1">Kata Tebal (EN)</label>
                                        <input
                                            type="text"
                                            value={m.highlightEn || ""}
                                            onChange={(e) => updateMetricItem(idx, "highlightEn", e.target.value)}
                                            className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:border-brand focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-400 mb-1">Kata Tebal (ID)</label>
                                        <input
                                            type="text"
                                            value={m.highlightId || ""}
                                            onChange={(e) => updateMetricItem(idx, "highlightId", e.target.value)}
                                            className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:border-brand focus:outline-none"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs text-gray-400 mb-1">Label Lengkap (EN)</label>
                                        <input
                                            type="text"
                                            value={m.labelEn || ""}
                                            onChange={(e) => updateMetricItem(idx, "labelEn", e.target.value)}
                                            className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:border-brand focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-400 mb-1">Label Lengkap (ID)</label>
                                        <input
                                            type="text"
                                            value={m.labelId || ""}
                                            onChange={(e) => updateMetricItem(idx, "labelId", e.target.value)}
                                            className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:border-brand focus:outline-none"
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    </div>

                    {/* 1C. Running Ticker */}
                    <div className="border-t border-white/10 pt-5 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <div className="text-xs font-bold uppercase tracking-wider text-[#00b2be]">
                                    1C. Running Ticker Pita Bawah
                                </div>
                                <p className="text-xs text-gray-400 mt-0.5">
                                    Teks berjalan tanpa henti di bawah hero yang menampilkan inventaris dan impresi live.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={addTickerRow}
                                className="flex items-center gap-1.5 px-3 py-1.5 bg-brand/10 hover:bg-brand/20 text-brand text-xs font-semibold rounded-lg border border-brand/30 transition-all"
                            >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Tambah Item</span>
                            </button>
                        </div>
                    <div className="space-y-3">
                        {tickers.map((t, idx) => (
                            <div
                                key={idx}
                                className="flex flex-col md:flex-row items-start md:items-center gap-3 bg-black/40 border border-white/10 rounded-xl p-3"
                            >
                                <span className="text-xs font-mono text-gray-500 w-6 shrink-0">#{idx + 1}</span>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1 w-full">
                                    <input
                                        type="text"
                                        value={t.productType}
                                        onChange={(e) => updateTickerItem(idx, "productType", e.target.value)}
                                        placeholder="Tipe Produk (cth: LED Screen)"
                                        className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs focus:border-brand focus:outline-none"
                                    />
                                    <input
                                        type="text"
                                        value={t.locationName}
                                        onChange={(e) => updateTickerItem(idx, "locationName", e.target.value)}
                                        placeholder="Nama Lokasi (cth: Kuningan City)"
                                        className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs focus:border-brand focus:outline-none"
                                    />
                                    <input
                                        type="text"
                                        value={t.impressions}
                                        onChange={(e) => updateTickerItem(idx, "impressions", e.target.value)}
                                        placeholder="Impresi (cth: 2,870,139 impressions/mo)"
                                        className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs focus:border-brand focus:outline-none"
                                    />
                                </div>

                                <button
                                    type="button"
                                    onClick={() => removeTickerRow(idx)}
                                    className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-all self-end md:self-auto"
                                    title="Hapus Baris"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                    </div>
            </CollapsibleSection>

            {/* Section 2: Five Connection Layers */}
            <CollapsibleSection
                number={2}
                title="Five Connection Layers"
                description="Kelola header section, 5 pilar ekosistem MING, dan gambar latar belakang."
                isOpen={Boolean(openSections[2])}
                isActive={activeSection.selector === "#solutions"}
                onToggle={() => toggleSection(2)}
                onFocusSection={() => focusSection("#solutions", "2. Five Connection Layers")}
            >
                    <div className="bg-black/30 border border-white/10 rounded-xl p-4 space-y-3">
                        <div className="text-xs font-bold text-[#00b2be]">Header Section (Five Connection Layers)</div>
                        <div className="grid gap-3 md:grid-cols-2">
                            <input
                                type="text"
                                value={sectionHeaders.layers.titleEn}
                                onChange={(e) => updateSectionHeader("layers", "titleEn", e.target.value)}
                                placeholder="Title (EN)"
                                className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                            />
                            <input
                                type="text"
                                value={sectionHeaders.layers.titleId}
                                onChange={(e) => updateSectionHeader("layers", "titleId", e.target.value)}
                                placeholder="Title (ID)"
                                className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                            />
                            <input
                                type="text"
                                value={sectionHeaders.layers.subtitleEn}
                                onChange={(e) => updateSectionHeader("layers", "subtitleEn", e.target.value)}
                                placeholder="Subtitle (EN)"
                                className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                            />
                            <input
                                type="text"
                                value={sectionHeaders.layers.subtitleId}
                                onChange={(e) => updateSectionHeader("layers", "subtitleId", e.target.value)}
                                placeholder="Subtitle (ID)"
                                className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                            />
                            <textarea
                                rows={2}
                                value={sectionHeaders.layers.descEn}
                                onChange={(e) => updateSectionHeader("layers", "descEn", e.target.value)}
                                placeholder="Description (EN)"
                                className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                            />
                            <textarea
                                rows={2}
                                value={sectionHeaders.layers.descId}
                                onChange={(e) => updateSectionHeader("layers", "descId", e.target.value)}
                                placeholder="Description (ID)"
                                className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                            />
                        </div>
                        <div className="grid gap-3 md:grid-cols-3 pt-1">
                            <FontPresetSelect label="Font Title" value={sectionHeaders.layers.titleFontId} defaultCode="2xl" presets={typographyPresets} onChange={(val) => updateSectionHeader("layers", "titleFontId", val)} />
                            <FontPresetSelect label="Font Subtitle" value={sectionHeaders.layers.subtitleFontId} defaultCode="xl" presets={typographyPresets} onChange={(val) => updateSectionHeader("layers", "subtitleFontId", val)} />
                            <FontPresetSelect label="Font Description" value={sectionHeaders.layers.descFontId} defaultCode="lg" presets={typographyPresets} onChange={(val) => updateSectionHeader("layers", "descFontId", val)} />
                        </div>
                    </div>

                    <div className="space-y-6">
                        {layers.map((l, idx) => (
                            <div key={idx} className="bg-black/40 border border-white/10 rounded-xl p-5 space-y-4">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
                                    <div className="flex items-center gap-3">
                                        <span className="text-xs font-mono px-2 py-0.5 bg-brand/10 text-brand rounded">
                                            Pilar #{idx + 1}
                                        </span>
                                        <span className="font-bold text-white text-sm">{l.badgeText}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <label className="flex items-center gap-2 text-xs text-gray-400">
                                            <span>Link Solution:</span>
                                            <select
                                                value={l.solutionPageId || ""}
                                                onChange={(e) => {
                                                    const next = [...layers];
                                                    next[idx] = { ...next[idx], solutionPageId: e.target.value || null };
                                                    setLayers(next);
                                                }}
                                                className="rounded-lg border border-white/10 bg-black/60 px-2.5 py-1 text-xs text-white focus:border-brand focus:outline-none"
                                            >
                                                <option value="">-- Tidak terhubung --</option>
                                                {solutions.map((sol) => (
                                                    <option key={sol.id} value={sol.id}>
                                                        {sol.badgeText} (/solutions/{sol.slug})
                                                    </option>
                                                ))}
                                            </select>
                                        </label>
                                        <span className="text-xs text-gray-500 font-mono">key: {l.tabKey}</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-medium text-blue-400 mb-1">
                                            Title (EN)
                                        </label>
                                        <input
                                            type="text"
                                            value={l.titleEn || ""}
                                            onChange={(e) => updateLayerItem(idx, "titleEn", e.target.value)}
                                            className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:border-brand focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-brand mb-1">
                                            Judul Pilar (ID)
                                        </label>
                                        <input
                                            type="text"
                                            value={l.titleId || ""}
                                            onChange={(e) => updateLayerItem(idx, "titleId", e.target.value)}
                                            className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:border-brand focus:outline-none"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-medium text-blue-400 mb-1">
                                            Description (EN)
                                        </label>
                                        <textarea
                                            rows={2}
                                            value={l.descEn || ""}
                                            onChange={(e) => updateLayerItem(idx, "descEn", e.target.value)}
                                            className="w-full bg-black/60 border border-white/10 rounded-lg p-2.5 text-white text-sm focus:border-brand focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-brand mb-1">
                                            Deskripsi (ID)
                                        </label>
                                        <textarea
                                            rows={2}
                                            value={l.descId || ""}
                                            onChange={(e) => updateLayerItem(idx, "descId", e.target.value)}
                                            className="w-full bg-black/60 border border-white/10 rounded-lg p-2.5 text-white text-sm focus:border-brand focus:outline-none"
                                        />
                                    </div>
                                </div>

                                {/* Image Preview & Upload */}
                                <div className="pt-2 border-t border-white/5">
                                    <label className="block text-xs font-medium text-gray-300 mb-2">
                                        Foto Latar Belakang Pilar
                                    </label>
                                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                                        {l.imageUrl && (
                                            <div className="relative w-40 h-24 rounded-lg overflow-hidden border border-white/10 bg-black shrink-0">
                                                <img
                                                    src={l.imageUrl}
                                                    alt={l.badgeText}
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                        )}

                                        <div className="space-y-2 flex-1 w-full">
                                            <input
                                                type="text"
                                                value={l.imageUrl}
                                                onChange={(e) => updateLayerItem(idx, "imageUrl", e.target.value)}
                                                placeholder="/assets/media/eco-...webp atau URL gambar"
                                                className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs font-mono focus:border-brand focus:outline-none"
                                            />

                                            <div className="flex flex-wrap items-center gap-2">
                                                <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/15 text-white text-xs font-medium rounded-lg border border-white/15 transition-all">
                                                    <Upload className="w-3.5 h-3.5" />
                                                    <span>
                                                        {uploadingIndex === idx ? "Mengompres..." : "Upload Foto Baru"}
                                                    </span>
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        className="hidden"
                                                        disabled={uploadingIndex === idx}
                                                        onChange={(e) => {
                                                            const file = e.target.files?.[0];
                                                            if (file) handleLayerImageUpload(idx, file);
                                                        }}
                                                    />
                                                </label>
                                                <button
                                                    type="button"
                                                    onClick={() => setMediaPickerTarget({ type: "layer", index: idx })}
                                                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#00b2be]/40 bg-[#00b2be]/15 px-3 py-1.5 text-xs font-semibold text-[#00b2be] transition-all hover:bg-[#00b2be] hover:text-white"
                                                >
                                                    <ImageIcon className="w-3.5 h-3.5" />
                                                    <span>Media Library</span>
                                                </button>
                                                <span className="text-[11px] text-gray-500">
                                                    (Otomatis dikonversi ke WebP tajam &amp; ringan)
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </CollapsibleSection>

            {/* Section 3: Journey & Milestones */}
            <CollapsibleSection
                number={3}
                title="Journey & Milestones"
                description="Linimasa perjalanan MING Promotion dari 1999 hingga saat ini."
                isOpen={Boolean(openSections[3])}
                isActive={activeSection.selector === "#milestones"}
                onToggle={() => toggleSection(3)}
                onFocusSection={() => focusSection("#milestones", "3. Journey & Milestones")}
                headerExtra={
                    <button
                        type="button"
                        onClick={() =>
                            setMilestones((prev) => [
                                ...prev,
                                {
                                    year: "2027",
                                    nameEn: "New Milestone",
                                    nameId: "Pencapaian Baru",
                                    descEn: "Describe the milestone.",
                                    descId: "Jelaskan pencapaian.",
                                    imageUrl: "/assets/media/milestones/mobile-led.webp",
                                    pos: prev.length % 2 === 0 ? "pos-below" : "pos-above",
                                    isEndpoint: false,
                                },
                            ])
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-brand/30 bg-brand/10 px-3 py-1.5 text-xs font-semibold text-brand hover:bg-brand/20"
                    >
                        <Plus className="w-3.5 h-3.5" /> Tambah Tahun
                    </button>
                }
            >

                <div className="bg-black/30 border border-white/10 rounded-xl p-4 space-y-3">
                    <div className="text-xs font-bold text-[#00b2be]">Header Section (Eyebrow, Title, Description)</div>
                    <div className="grid gap-3 md:grid-cols-2">
                        <input
                            type="text"
                            value={sectionHeaders.milestones.eyebrowEn}
                            onChange={(e) => updateSectionHeader("milestones", "eyebrowEn", e.target.value)}
                            placeholder="Eyebrow (EN)"
                            className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                        />
                        <input
                            type="text"
                            value={sectionHeaders.milestones.eyebrowId}
                            onChange={(e) => updateSectionHeader("milestones", "eyebrowId", e.target.value)}
                            placeholder="Eyebrow (ID)"
                            className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                        />
                        <input
                            type="text"
                            value={sectionHeaders.milestones.titleEn}
                            onChange={(e) => updateSectionHeader("milestones", "titleEn", e.target.value)}
                            placeholder="Title (EN)"
                            className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                        />
                        <input
                            type="text"
                            value={sectionHeaders.milestones.titleId}
                            onChange={(e) => updateSectionHeader("milestones", "titleId", e.target.value)}
                            placeholder="Title (ID)"
                            className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                        />
                        <textarea
                            rows={2}
                            value={sectionHeaders.milestones.descEn}
                            onChange={(e) => updateSectionHeader("milestones", "descEn", e.target.value)}
                            placeholder="Description (EN)"
                            className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                        />
                        <textarea
                            rows={2}
                            value={sectionHeaders.milestones.descId}
                            onChange={(e) => updateSectionHeader("milestones", "descId", e.target.value)}
                            placeholder="Description (ID)"
                            className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                        />
                    </div>
                    <div className="grid gap-3 md:grid-cols-3 pt-1">
                        <FontPresetSelect label="Font Eyebrow" value={sectionHeaders.milestones.eyebrowFontId} defaultCode="xs" presets={typographyPresets} onChange={(val) => updateSectionHeader("milestones", "eyebrowFontId", val)} />
                        <FontPresetSelect label="Font Title" value={sectionHeaders.milestones.titleFontId} defaultCode="2xl" presets={typographyPresets} onChange={(val) => updateSectionHeader("milestones", "titleFontId", val)} />
                        <FontPresetSelect label="Font Description" value={sectionHeaders.milestones.descFontId} defaultCode="lg" presets={typographyPresets} onChange={(val) => updateSectionHeader("milestones", "descFontId", val)} />
                    </div>
                </div>

                <div className="space-y-4">
                    {milestones.map((m, idx) => (
                        <div key={m.id ?? `ms-${idx}`} className="bg-black/40 border border-white/10 rounded-xl p-4 space-y-3">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-[#ffcf00]">Node {idx + 1}: {m.year}</span>
                                <button
                                    type="button"
                                    onClick={() => setMilestones((prev) => prev.filter((_, i) => i !== idx))}
                                    className="rounded-lg p-1.5 text-red-400 hover:bg-red-500/15"
                                    title="Hapus Milestone"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                            <div className="grid gap-3 md:grid-cols-3">
                                <input
                                    type="text"
                                    value={m.year}
                                    onChange={(e) => setMilestones((prev) => prev.map((it, i) => (i === idx ? { ...it, year: e.target.value } : it)))}
                                    placeholder="Tahun"
                                    className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                                />
                                <input
                                    type="text"
                                    value={m.nameEn}
                                    onChange={(e) => setMilestones((prev) => prev.map((it, i) => (i === idx ? { ...it, nameEn: e.target.value } : it)))}
                                    placeholder="Nama (EN)"
                                    className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                                />
                                <input
                                    type="text"
                                    value={m.nameId}
                                    onChange={(e) => setMilestones((prev) => prev.map((it, i) => (i === idx ? { ...it, nameId: e.target.value } : it)))}
                                    placeholder="Nama (ID)"
                                    className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                                />
                            </div>
                            <div className="grid gap-3 md:grid-cols-2">
                                <input
                                    type="text"
                                    value={m.descEn}
                                    onChange={(e) => setMilestones((prev) => prev.map((it, i) => (i === idx ? { ...it, descEn: e.target.value } : it)))}
                                    placeholder="Deskripsi (EN)"
                                    className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                                />
                                <input
                                    type="text"
                                    value={m.descId}
                                    onChange={(e) => setMilestones((prev) => prev.map((it, i) => (i === idx ? { ...it, descId: e.target.value } : it)))}
                                    placeholder="Deskripsi (ID)"
                                    className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                                />
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                                <input
                                    type="text"
                                    value={m.imageUrl}
                                    onChange={(e) => setMilestones((prev) => prev.map((it, i) => (i === idx ? { ...it, imageUrl: e.target.value } : it)))}
                                    placeholder="Image URL"
                                    className="flex-1 min-w-[200px] bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs font-mono"
                                />
                                <button
                                    type="button"
                                    onClick={() => setMediaPickerTarget({ type: "milestone", index: idx })}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#00b2be]/40 bg-[#00b2be]/15 px-3 py-1.5 text-xs font-semibold text-[#00b2be] hover:bg-[#00b2be] hover:text-white"
                                >
                                    <ImageIcon className="w-3.5 h-3.5" /> Media Library
                                </button>
                                <select
                                    value={m.pos}
                                    onChange={(e) => setMilestones((prev) => prev.map((it, i) => (i === idx ? { ...it, pos: e.target.value } : it)))}
                                    className="bg-black/60 border border-white/10 rounded-lg px-2.5 py-2 text-white text-xs"
                                >
                                    <option value="pos-below">Label di Bawah</option>
                                    <option value="pos-above">Label di Atas</option>
                                </select>
                            </div>
                        </div>
                    ))}
                </div>
            </CollapsibleSection>

            {/* Section 4: Find Your Best Quiz */}
            <CollapsibleSection
                number={4}
                title="Find Your Best Quiz (Solution Finder)"
                description="Edit pertanyaan dan opsi jawaban pada kuis interaktif rekomendasi media."
                isOpen={Boolean(openSections[4])}
                isActive={activeSection.selector === "#solution-finder"}
                onToggle={() => toggleSection(4)}
                onFocusSection={() => focusSection("#solution-finder", "4. Find Your Best Quiz")}
            >

                <div className="bg-black/30 border border-white/10 rounded-xl p-4 space-y-3">
                    <div className="text-xs font-bold text-[#00b2be]">Header Section &amp; Sidebar Quiz</div>
                    <div className="grid gap-3 md:grid-cols-2">
                        <input
                            type="text"
                            value={sectionHeaders.quiz.titleEn}
                            onChange={(e) => updateSectionHeader("quiz", "titleEn", e.target.value)}
                            placeholder="Main Title (EN)"
                            className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                        />
                        <input
                            type="text"
                            value={sectionHeaders.quiz.titleId}
                            onChange={(e) => updateSectionHeader("quiz", "titleId", e.target.value)}
                            placeholder="Main Title (ID)"
                            className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                        />
                        <textarea
                            rows={2}
                            value={sectionHeaders.quiz.descEn}
                            onChange={(e) => updateSectionHeader("quiz", "descEn", e.target.value)}
                            placeholder="Main Description (EN)"
                            className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                        />
                        <textarea
                            rows={2}
                            value={sectionHeaders.quiz.descId}
                            onChange={(e) => updateSectionHeader("quiz", "descId", e.target.value)}
                            placeholder="Main Description (ID)"
                            className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                        />
                        <input
                            type="text"
                            value={sectionHeaders.quiz.eyebrowEn}
                            onChange={(e) => updateSectionHeader("quiz", "eyebrowEn", e.target.value)}
                            placeholder="Sidebar Eyebrow (EN)"
                            className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                        />
                        <input
                            type="text"
                            value={sectionHeaders.quiz.eyebrowId}
                            onChange={(e) => updateSectionHeader("quiz", "eyebrowId", e.target.value)}
                            placeholder="Sidebar Eyebrow (ID)"
                            className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                        />
                        <input
                            type="text"
                            value={sectionHeaders.quiz.subtitleEn}
                            onChange={(e) => updateSectionHeader("quiz", "subtitleEn", e.target.value)}
                            placeholder="Sidebar Title (EN)"
                            className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                        />
                        <input
                            type="text"
                            value={sectionHeaders.quiz.subtitleId}
                            onChange={(e) => updateSectionHeader("quiz", "subtitleId", e.target.value)}
                            placeholder="Sidebar Title (ID)"
                            className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                        />
                    </div>
                    <div className="grid gap-3 md:grid-cols-4 pt-1">
                        <FontPresetSelect label="Font Main Title" value={sectionHeaders.quiz.titleFontId} defaultCode="2xl" presets={typographyPresets} onChange={(val) => updateSectionHeader("quiz", "titleFontId", val)} />
                        <FontPresetSelect label="Font Description" value={sectionHeaders.quiz.descFontId} defaultCode="lg" presets={typographyPresets} onChange={(val) => updateSectionHeader("quiz", "descFontId", val)} />
                        <FontPresetSelect label="Font Sidebar Eyebrow" value={sectionHeaders.quiz.eyebrowFontId} defaultCode="xs" presets={typographyPresets} onChange={(val) => updateSectionHeader("quiz", "eyebrowFontId", val)} />
                        <FontPresetSelect label="Font Sidebar Title" value={sectionHeaders.quiz.subtitleFontId} defaultCode="xl" presets={typographyPresets} onChange={(val) => updateSectionHeader("quiz", "subtitleFontId", val)} />
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-gray-300">
                            Daftar Pertanyaan &amp; Opsi Jawaban ({quizQuestions.length})
                        </span>
                        <button
                            type="button"
                            onClick={() =>
                                setQuizQuestions((prev) => [
                                    ...prev,
                                    {
                                        titleEn: `New Question ${prev.length + 1}`,
                                        titleId: `Pertanyaan Baru ${prev.length + 1}`,
                                        subEn: "Choose the option that best matches your campaign.",
                                        subId: "Pilih opsi yang paling sesuai dengan kampanye Anda.",
                                        options: [
                                            {
                                                val: "mall",
                                                labelEn: "Option 1",
                                                labelId: "Opsi 1",
                                                subEn: "Option description",
                                                subId: "Deskripsi opsi",
                                            },
                                        ],
                                    },
                                ])
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#00b2be]/40 bg-[#00b2be]/15 px-3 py-1.5 text-xs font-semibold text-[#00b2be] hover:bg-[#00b2be] hover:text-black transition-colors"
                        >
                            + Tambah Pertanyaan
                        </button>
                    </div>
                    {quizQuestions.map((q, qIdx) => (
                        <div key={q.id ?? `q-${qIdx}`} className="bg-black/40 border border-white/10 rounded-xl p-4 space-y-3">
                            <div className="flex items-center justify-between">
                                <div className="text-xs font-bold text-[#00b2be]">Pertanyaan {qIdx + 1}</div>
                                {quizQuestions.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => setQuizQuestions((prev) => prev.filter((_, i) => i !== qIdx))}
                                        className="text-[11px] font-medium text-red-400 hover:text-red-300"
                                    >
                                        Hapus Pertanyaan
                                    </button>
                                )}
                            </div>
                            <div className="grid gap-3 md:grid-cols-2">
                                <label className="block space-y-1">
                                    <span className="text-[11px] text-blue-400 font-medium">Judul Pertanyaan (EN)</span>
                                    <input
                                        type="text"
                                        value={q.titleEn}
                                        onChange={(e) => setQuizQuestions((prev) => prev.map((it, i) => (i === qIdx ? { ...it, titleEn: e.target.value } : it)))}
                                        placeholder="Judul Pertanyaan (EN)"
                                        className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                                    />
                                </label>
                                <label className="block space-y-1">
                                    <span className="text-[11px] text-brand font-medium">Judul Pertanyaan (ID)</span>
                                    <input
                                        type="text"
                                        value={q.titleId}
                                        onChange={(e) => setQuizQuestions((prev) => prev.map((it, i) => (i === qIdx ? { ...it, titleId: e.target.value } : it)))}
                                        placeholder="Judul Pertanyaan (ID)"
                                        className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                                    />
                                </label>
                                <label className="block space-y-1">
                                    <span className="text-[11px] text-blue-400 font-medium">Subjudul (EN)</span>
                                    <input
                                        type="text"
                                        value={q.subEn}
                                        onChange={(e) => setQuizQuestions((prev) => prev.map((it, i) => (i === qIdx ? { ...it, subEn: e.target.value } : it)))}
                                        placeholder="Subjudul (EN)"
                                        className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                                    />
                                </label>
                                <label className="block space-y-1">
                                    <span className="text-[11px] text-brand font-medium">Subjudul (ID)</span>
                                    <input
                                        type="text"
                                        value={q.subId}
                                        onChange={(e) => setQuizQuestions((prev) => prev.map((it, i) => (i === qIdx ? { ...it, subId: e.target.value } : it)))}
                                        placeholder="Subjudul (ID)"
                                        className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                                    />
                                </label>
                            </div>
                            <div className="space-y-2 border-t border-white/10 pt-3">
                                <div className="flex items-center justify-between">
                                    <div className="text-[11px] font-semibold text-gray-400">Opsi Jawaban:</div>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setQuizQuestions((prev) =>
                                                prev.map((it, i) =>
                                                    i === qIdx
                                                        ? {
                                                              ...it,
                                                              options: [
                                                                  ...it.options,
                                                                  {
                                                                      val: `opt-${it.options.length + 1}`,
                                                                      labelEn: `Option ${it.options.length + 1}`,
                                                                      labelId: `Opsi ${it.options.length + 1}`,
                                                                      subEn: "",
                                                                      subId: "",
                                                                  },
                                                              ],
                                                          }
                                                        : it
                                                )
                                            )
                                        }
                                        className="text-[11px] font-semibold text-[#00b2be] hover:text-white transition-colors"
                                    >
                                        + Tambah Opsi
                                    </button>
                                </div>
                                {q.options.map((opt, oIdx) => (
                                    <div key={opt.id ?? `opt-${oIdx}`} className="rounded-xl border border-white/10 bg-black/40 p-2.5 space-y-2">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <label className="flex items-center gap-2 text-[11px] text-gray-300">
                                                <span className="font-semibold text-[#00b2be]">Target Solusi:</span>
                                                <select
                                                    value={opt.targetSolution ?? ""}
                                                    onChange={(e) =>
                                                        setQuizQuestions((prev) =>
                                                            prev.map((it, i) =>
                                                                i === qIdx
                                                                    ? {
                                                                          ...it,
                                                                          options: it.options.map((o, j) =>
                                                                              j === oIdx ? { ...o, targetSolution: e.target.value || null } : o
                                                                          ),
                                                                      }
                                                                    : it
                                                            )
                                                        )
                                                    }
                                                    className="bg-black/70 border border-white/15 rounded-lg px-2 py-1 text-xs text-white focus:border-brand focus:outline-none"
                                                >
                                                    <option value="">Auto (Default)</option>
                                                    <option value="the-inside">THE INSIDE</option>
                                                    <option value="the-roadside">THE ROADSIDE</option>
                                                    <option value="the-movement">THE MOVEMENT</option>
                                                    <option value="the-experience">THE EXPERIENCE</option>
                                                    <option value="the-brain">THE BRAIN</option>
                                                </select>
                                            </label>
                                            {q.options.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setQuizQuestions((prev) =>
                                                            prev.map((it, i) =>
                                                                i === qIdx
                                                                    ? { ...it, options: it.options.filter((_, j) => j !== oIdx) }
                                                                    : it
                                                            )
                                                        )
                                                    }
                                                    className="rounded-lg px-2 py-1 text-[11px] font-semibold text-red-400 hover:bg-red-500/10 hover:text-red-300"
                                                    title="Hapus opsi"
                                                >
                                                    Hapus Opsi
                                                </button>
                                            )}
                                        </div>
                                        <div className="grid gap-2 sm:grid-cols-2">
                                            <input
                                                type="text"
                                                value={opt.labelEn}
                                                onChange={(e) =>
                                                    setQuizQuestions((prev) =>
                                                        prev.map((it, i) =>
                                                            i === qIdx
                                                                ? {
                                                                      ...it,
                                                                      options: it.options.map((o, j) => (j === oIdx ? { ...o, labelEn: e.target.value } : o)),
                                                                  }
                                                                : it
                                                        )
                                                    )
                                                }
                                                placeholder="Label EN"
                                                className="bg-black/60 border border-white/10 rounded-lg px-2.5 py-1.5 text-white text-xs"
                                            />
                                            <input
                                                type="text"
                                                value={opt.labelId}
                                                onChange={(e) =>
                                                    setQuizQuestions((prev) =>
                                                        prev.map((it, i) =>
                                                            i === qIdx
                                                                ? {
                                                                      ...it,
                                                                      options: it.options.map((o, j) => (j === oIdx ? { ...o, labelId: e.target.value } : o)),
                                                                  }
                                                                : it
                                                        )
                                                    )
                                                }
                                                placeholder="Label ID"
                                                className="bg-black/60 border border-white/10 rounded-lg px-2.5 py-1.5 text-white text-xs"
                                            />
                                            <input
                                                type="text"
                                                value={opt.subEn}
                                                onChange={(e) =>
                                                    setQuizQuestions((prev) =>
                                                        prev.map((it, i) =>
                                                            i === qIdx
                                                                ? {
                                                                      ...it,
                                                                      options: it.options.map((o, j) => (j === oIdx ? { ...o, subEn: e.target.value } : o)),
                                                                  }
                                                                : it
                                                        )
                                                    )
                                                }
                                                placeholder="Sub EN"
                                                className="bg-black/60 border border-white/10 rounded-lg px-2.5 py-1.5 text-white text-xs"
                                            />
                                            <input
                                                type="text"
                                                value={opt.subId}
                                                onChange={(e) =>
                                                    setQuizQuestions((prev) =>
                                                        prev.map((it, i) =>
                                                            i === qIdx
                                                                ? {
                                                                      ...it,
                                                                      options: it.options.map((o, j) => (j === oIdx ? { ...o, subId: e.target.value } : o)),
                                                                  }
                                                                : it
                                                        )
                                                    )
                                                }
                                                placeholder="Sub ID"
                                                className="bg-black/60 border border-white/10 rounded-lg px-2.5 py-1.5 text-white text-xs"
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}

                    <div className="bg-black/30 border border-white/10 rounded-xl p-4 space-y-3">
                        <div>
                            <div className="text-xs font-bold text-[#00b2be]">Kartu Hasil Rekomendasi (5 Solusi)</div>
                            <p className="text-[11px] text-gray-400 mt-0.5">
                                Edit tampilan kartu hasil yang muncul setelah user selesai menjawab ke-4 pertanyaan.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                            {SOLUTION_RESULT_KEYS.map((key) => (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => setActiveResultTab(key)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                                        activeResultTab === key
                                            ? "bg-[#ffcf00] text-black"
                                            : "bg-black/50 text-gray-300 border border-white/10 hover:text-white"
                                    }`}
                                >
                                    {quizResults[key].badge}
                                </button>
                            ))}
                        </div>
                        {(() => {
                            const activeRes = quizResults[activeResultTab];
                            const updateResField = (field: keyof typeof activeRes, value: string) => {
                                setQuizResults((prev) => ({
                                    ...prev,
                                    [activeResultTab]: { ...prev[activeResultTab], [field]: value },
                                }));
                            };
                            return (
                                <div className="grid gap-2.5 sm:grid-cols-2">
                                    <input type="text" value={activeRes.titleEn} onChange={(e) => updateResField("titleEn", e.target.value)} placeholder="Judul Hasil (EN)" className="bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white text-xs" />
                                    <input type="text" value={activeRes.titleId} onChange={(e) => updateResField("titleId", e.target.value)} placeholder="Judul Hasil (ID)" className="bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white text-xs" />
                                    <textarea rows={2} value={activeRes.descEn} onChange={(e) => updateResField("descEn", e.target.value)} placeholder="Deskripsi Hasil (EN)" className="bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white text-xs" />
                                    <textarea rows={2} value={activeRes.descId} onChange={(e) => updateResField("descId", e.target.value)} placeholder="Deskripsi Hasil (ID)" className="bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white text-xs" />
                                    <input type="text" value={activeRes.roleEn} onChange={(e) => updateResField("roleEn", e.target.value)} placeholder="Role (EN)" className="bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white text-xs" />
                                    <input type="text" value={activeRes.roleId} onChange={(e) => updateResField("roleId", e.target.value)} placeholder="Role (ID)" className="bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white text-xs" />
                                    <input type="text" value={activeRes.envEn} onChange={(e) => updateResField("envEn", e.target.value)} placeholder="Environment (EN)" className="bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white text-xs" />
                                    <input type="text" value={activeRes.envId} onChange={(e) => updateResField("envId", e.target.value)} placeholder="Environment (ID)" className="bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white text-xs" />
                                    <input type="text" value={activeRes.formatEn} onChange={(e) => updateResField("formatEn", e.target.value)} placeholder="Format (EN)" className="bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white text-xs" />
                                    <input type="text" value={activeRes.formatId} onChange={(e) => updateResField("formatId", e.target.value)} placeholder="Format (ID)" className="bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white text-xs" />
                                    <input type="text" value={activeRes.imageUrl} onChange={(e) => updateResField("imageUrl", e.target.value)} placeholder="Image URL" className="bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white text-xs" />
                                    <input type="text" value={activeRes.href} onChange={(e) => updateResField("href", e.target.value)} placeholder="Button Link (/solutions/...)" className="bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white text-xs" />
                                </div>
                            );
                        })()}
                    </div>
                </div>
            </CollapsibleSection>

            {/* Clients & Testimonials (Master Data Relasional) */}
            <CollapsibleSection
                number={5}
                title="Clients & Testimonials (Master Data)"
                description="Judul section Testimonials & shortcut ke Master Data Client / Testimonial."
                isOpen={Boolean(openSections[6])}
                isActive={activeSection.selector === "#clients"}
                onToggle={() => toggleSection(6)}
                onFocusSection={() => focusSection("#clients", "5. Clients & Testimonials")}
            >
                <div className="space-y-4">
                    <div className="grid gap-3 md:grid-cols-2">
                        <input
                            type="text"
                            value={sectionHeaders.testimonials.titleEn}
                            onChange={(e) => updateSectionHeader("testimonials", "titleEn", e.target.value)}
                            placeholder="Section Title (EN)"
                            className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                        />
                        <input
                            type="text"
                            value={sectionHeaders.testimonials.titleId}
                            onChange={(e) => updateSectionHeader("testimonials", "titleId", e.target.value)}
                            placeholder="Section Title (ID)"
                            className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                        />
                    </div>
                    <FontPresetSelect
                        label="Font Section Heading"
                        value={sectionHeaders.testimonials.titleFontId}
                        defaultCode="2xl"
                        presets={typographyPresets}
                        onChange={(val) => updateSectionHeader("testimonials", "titleFontId", val)}
                    />
                    <div className="flex flex-wrap gap-3 pt-1">
                        <a
                            href="/dashboard/clients"
                            className="inline-flex items-center gap-2 rounded-lg border border-brand/40 bg-brand/15 px-3.5 py-2 text-xs font-semibold text-brand hover:bg-brand hover:text-black transition-colors"
                        >
                            Kelola Client Logos (/dashboard/clients)
                        </a>
                        <a
                            href="/dashboard/testimonials"
                            className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-gray-200 hover:bg-white/10 transition-colors"
                        >
                            Kelola Testimonials (/dashboard/testimonials)
                        </a>
                    </div>
                </div>
            </CollapsibleSection>

            {/* Section 5: Contact CTA */}
            <CollapsibleSection
                number={5}
                title="Contact CTA (Your city, our stage.)"
                description="Teks ajakan penutup sebelum FAQ dan Footer."
                isOpen={Boolean(openSections[5])}
                isActive={activeSection.selector === "#contact"}
                onToggle={() => toggleSection(5)}
                onFocusSection={() => focusSection("#contact", "5. Contact CTA")}
            >

                <div className="grid gap-3 md:grid-cols-2">
                    <input
                        type="text"
                        value={contactCta.titleEn ?? ""}
                        onChange={(e) => setContactCta((prev) => ({ ...prev, titleEn: e.target.value }))}
                        placeholder="Title (EN)"
                        className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                    />
                    <input
                        type="text"
                        value={contactCta.titleId ?? ""}
                        onChange={(e) => setContactCta((prev) => ({ ...prev, titleId: e.target.value }))}
                        placeholder="Title (ID)"
                        className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                    />
                    <input
                        type="text"
                        value={contactCta.emphasisEn ?? ""}
                        onChange={(e) => setContactCta((prev) => ({ ...prev, emphasisEn: e.target.value }))}
                        placeholder="Emphasis (EN)"
                        className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                    />
                    <input
                        type="text"
                        value={contactCta.emphasisId ?? ""}
                        onChange={(e) => setContactCta((prev) => ({ ...prev, emphasisId: e.target.value }))}
                        placeholder="Emphasis (ID)"
                        className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                    />
                </div>
                <div className="grid gap-3 md:grid-cols-2">
                    <textarea
                        rows={2}
                        value={contactCta.descEn ?? ""}
                        onChange={(e) => setContactCta((prev) => ({ ...prev, descEn: e.target.value }))}
                        placeholder="Description (EN)"
                        className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                    />
                    <textarea
                        rows={2}
                        value={contactCta.descId ?? ""}
                        onChange={(e) => setContactCta((prev) => ({ ...prev, descId: e.target.value }))}
                        placeholder="Description (ID)"
                        className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                    />
                </div>
                <div className="grid gap-3 md:grid-cols-3">
                    <input
                        type="text"
                        value={contactCta.buttonLabelEn ?? ""}
                        onChange={(e) => setContactCta((prev) => ({ ...prev, buttonLabelEn: e.target.value }))}
                        placeholder="Button Label (EN)"
                        className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                    />
                    <input
                        type="text"
                        value={contactCta.buttonLabelId ?? ""}
                        onChange={(e) => setContactCta((prev) => ({ ...prev, buttonLabelId: e.target.value }))}
                        placeholder="Button Label (ID)"
                        className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                    />
                    <input
                        type="text"
                        value={contactCta.buttonHref ?? ""}
                        onChange={(e) => setContactCta((prev) => ({ ...prev, buttonHref: e.target.value }))}
                        placeholder="Button URL"
                        className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                    />
                </div>
            </CollapsibleSection>
            </div>

            {livePreviewOpen && (
                <div className="flex flex-col rounded-2xl border border-white/15 bg-zinc-950 shadow-2xl overflow-hidden h-[calc(100vh-5rem)] sticky top-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-zinc-900/90 px-4 py-2.5">
                        <div className="flex items-center gap-2 min-w-0">
                            <Eye className="h-4 w-4 text-[#00b2be] shrink-0" />
                            <span className="text-xs font-bold text-white truncate">
                                Live Preview: Landing Page (/)
                            </span>
                            <span className="hidden sm:inline-block rounded-full bg-[#00b2be]/15 border border-[#00b2be]/30 px-2 py-0.5 text-[10px] font-semibold text-[#00b2be] truncate">
                                {activeSection.label}
                            </span>
                        </div>

                        <div className="flex items-center gap-2">
                            <div className="flex items-center rounded-lg border border-white/10 bg-black/40 p-0.5">
                                <button
                                    type="button"
                                    onClick={() => setPreviewDevice("desktop")}
                                    className={`rounded-md p-1 transition-colors ${
                                        previewDevice === "desktop" ? "bg-[#00b2be] text-white" : "text-gray-400 hover:text-white"
                                    }`}
                                >
                                    <Monitor className="h-3.5 w-3.5" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setPreviewDevice("mobile")}
                                    className={`rounded-md p-1 transition-colors ${
                                        previewDevice === "mobile" ? "bg-[#00b2be] text-white" : "text-gray-400 hover:text-white"
                                    }`}
                                >
                                    <Smartphone className="h-3.5 w-3.5" />
                                </button>
                            </div>

                            {previewDevice === "desktop" && (
                                <select
                                    value={previewScale}
                                    onChange={(e) => setPreviewScale(Number(e.target.value))}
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
                                    onClick={() => setPreviewLocale("en")}
                                    className={`rounded-md px-2 py-0.5 ${
                                        previewLocale === "en" ? "bg-[#ffcf00] text-black" : "text-gray-400"
                                    }`}
                                >
                                    EN
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setPreviewLocale("id")}
                                    className={`rounded-md px-2 py-0.5 ${
                                        previewLocale === "id" ? "bg-[#ffcf00] text-black" : "text-gray-400"
                                    }`}
                                >
                                    ID
                                </button>
                            </div>
                        </div>
                    </div>

                    <div ref={previewScrollRef} className="flex-1 overflow-auto bg-zinc-900/60 p-3">
                        <div
                            className={`mx-auto bg-black shadow-xl overflow-hidden ${
                                previewDevice === "mobile"
                                    ? "rounded-[24px] border-4 border-zinc-800 w-[390px]"
                                    : "w-full rounded-lg"
                            }`}
                        >
                            <div
                                className="landing-live-preview-root"
                                style={{
                                    ...(previewDevice === "desktop"
                                        ? {
                                              width: `${100 / previewScale}%`,
                                              transform: `scale(${previewScale})`,
                                              transformOrigin: "top left",
                                          }
                                        : {}),
                                    backgroundColor: "#ffffff",
                                    color: "#111827",
                                    fontFamily: "'Plus Jakarta Sans', 'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
                                    ["--ming-teal" as string]: "#00b2be",
                                    ["--ming-teal-dark" as string]: "#00838c",
                                    ["--ming-teal-hover" as string]: "#009aa6",
                                    ["--ming-teal-light" as string]: "#e6f9fa",
                                    ["--ming-teal-shadow" as string]: "rgba(0, 178, 190, 0.28)",
                                    ["--ming-yellow" as string]: "#fccd03",
                                    ["--ming-yellow-hover" as string]: "#e5b900",
                                    ["--ming-yellow-shadow" as string]: "rgba(252, 205, 3, 0.45)",
                                    ["--ming-black" as string]: "#000000",
                                    ["--ming-charcoal" as string]: "#111827",
                                    ["--ming-gray-light" as string]: "#f3f4f6",
                                    ["--ming-white" as string]: "#ffffff",
                                    ["--font-family" as string]: "'Plus Jakarta Sans', 'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
                                    ["--font-heading" as string]: "'Poppins', 'Plus Jakarta Sans', sans-serif",
                                }}
                            >
                                <HeroSection
                                    heroData={hero}
                                    metrics={metrics}
                                    tickers={tickers.filter((t) => t.isActive)}
                                    typographyPresets={typographyPresets}
                                    forcedLang={previewLocale}
                                />
                                <ConnectionLayers
                                    items={layers}
                                    header={sectionHeaders.layers}
                                    typographyPresets={typographyPresets}
                                    forcedLang={previewLocale}
                                />
                                <MilestonesSection
                                    items={milestones}
                                    header={sectionHeaders.milestones}
                                    typographyPresets={typographyPresets}
                                    forcedLang={previewLocale}
                                />
                                <SolutionFinderSection
                                    questions={quizQuestions}
                                    quizResults={quizResults}
                                    header={sectionHeaders.quiz}
                                    typographyPresets={typographyPresets}
                                    forcedLang={previewLocale}
                                />
                                <ContactCtaSection
                                    data={contactCta}
                                    forcedLang={previewLocale}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            )}
            </div>

            <MediaPickerModal
                isOpen={mediaPickerTarget !== null}
                onClose={() => setMediaPickerTarget(null)}
                onSelect={(url) => {
                    if (mediaPickerTarget?.type === "hero") {
                        setHero((prev) => ({ ...prev, heroImage: url }));
                    } else if (mediaPickerTarget?.type === "layer") {
                        updateLayerItem(mediaPickerTarget.index, "imageUrl", url);
                    } else if (mediaPickerTarget?.type === "milestone") {
                        setMilestones((prev) =>
                            prev.map((it, i) => (i === mediaPickerTarget.index ? { ...it, imageUrl: url } : it))
                        );
                    }
                    setMediaPickerTarget(null);
                }}
                title={
                    mediaPickerTarget?.type === "hero"
                        ? "Pilih Visual Hero"
                        : mediaPickerTarget?.type === "milestone"
                        ? "Pilih Gambar Milestone"
                        : "Pilih Gambar Latar Pilar"
                }
            />
        </div>
    );
}

