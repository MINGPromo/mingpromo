"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Inbox,
  Mail,
  MessageCircle,
  Monitor,
  Phone,
  RefreshCw,
  Save,
  Smartphone,
  Trash2,
} from "lucide-react";
import {
  deleteContactInquiry,
  updateContactInquiryStatus,
  updateContactPageConfig,
} from "@/app/actions/contact";
import { CollapsibleSection, SectionBulkControls } from "@/components/dashboard/collapsible-section";
import { MediaPickerModal } from "@/components/dashboard/media-picker-modal";
import {
  ContactUsView,
  type ContactSolutionOption,
} from "@/components/public/ContactUsView";
import {
  parseContactHighlights,
  parseContactSteps,
  type ContactHighlightItem,
  type ContactPageConfigInput,
  type ContactStepItem,
} from "@/lib/contact-defaults";
import type { SolutionNavLink } from "@/lib/solution-types";

export interface ContactInquiryRecord {
  id: string;
  email: string;
  name: string;
  whatsapp: string;
  company: string;
  interests: string;
  preferredArea: string;
  campaignNeeds: string;
  status: string;
  createdAt: string | Date;
}

interface ContactPageManagerProps {
  initialConfig: ContactPageConfigInput;
  initialInquiries: ContactInquiryRecord[];
  solutions: ContactSolutionOption[];
  solutionLinks: SolutionNavLink[];
  initialMode?: "editor" | "leads";
}

function formatWhatsappHref(raw: string): string | null {
  const digits = raw.replace(/\D+/g, "");
  if (digits.length < 6) return null;
  const normalized = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  return `https://wa.me/${normalized}`;
}

export function ContactPageManager({
  initialConfig,
  initialInquiries,
  solutions,
  solutionLinks,
  initialMode = "editor",
}: ContactPageManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [mode, setMode] = useState<"editor" | "leads">(initialMode);
  const [form, setForm] = useState<ContactPageConfigInput>(initialConfig);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [sourceFilter, setSourceFilter] = useState<"ALL" | "QUIZ" | "FORM" | "NEWSLETTER">("ALL");

  const [livePreviewOpen, setLivePreviewOpen] = useState(true);
  const [locale, setLocale] = useState<"en" | "id">("en");
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [scale, setScale] = useState<number>(0.6);
  const [mediaOpen, setMediaOpen] = useState(false);

  const [openSections, setOpenSections] = useState<Record<number, boolean>>({});
  const [activeSection, setActiveSection] = useState<{ selector: string; label: string }>({
    selector: ".contact-hero",
    label: "1. Hero Banner",
  });
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [feedback, setFeedback] = useState<{ message: string; type: "success" | "error" } | null>(
    null
  );

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setFeedback({ message, type });
    setTimeout(() => setFeedback(null), 3200);
  };

  useEffect(() => {
    if (!livePreviewOpen || mode !== "editor" || !scrollContainerRef.current) return;
    const container = scrollContainerRef.current;
    const target = container.querySelector(activeSection.selector);
    if (target instanceof HTMLElement) {
      const containerRect = container.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      const nextTop = container.scrollTop + (targetRect.top - containerRect.top) - 12;
      container.scrollTo({ top: Math.max(0, nextTop), behavior: "smooth" });
    }
  }, [activeSection.selector, livePreviewOpen, mode]);

  const steps = useMemo<ContactStepItem[]>(
    () => parseContactSteps(form.stepsJson),
    [form.stepsJson]
  );
  const highlights = useMemo<ContactHighlightItem[]>(
    () => parseContactHighlights(form.highlightsJson),
    [form.highlightsJson]
  );

  const updateStep = (idx: number, field: keyof ContactStepItem, value: string) => {
    const next = steps.map((s, i) => (i === idx ? { ...s, [field]: value } : s));
    setForm((prev) => ({ ...prev, stepsJson: JSON.stringify(next) }));
  };

  const updateHighlight = (idx: number, field: keyof ContactHighlightItem, value: string) => {
    const next = highlights.map((h, i) => (i === idx ? { ...h, [field]: value } : h));
    setForm((prev) => ({ ...prev, highlightsJson: JSON.stringify(next) }));
  };

  const toggleSection = (num: number) =>
    setOpenSections((prev) => ({ ...prev, [num]: !prev[num] }));
  const expandAll = () => setOpenSections({ 1: true, 2: true, 3: true, 4: true });
  const collapseAll = () => setOpenSections({});
  const focusSection = (selector: string, label: string) =>
    setActiveSection((prev) => (prev.selector === selector ? prev : { selector, label }));

  const handleSave = () => {
    startTransition(async () => {
      try {
        await updateContactPageConfig(form);
        showToast("Halaman Contact Us berhasil disimpan");
        router.refresh();
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Gagal menyimpan", "error");
      }
    });
  };

  const handleStatusChange = (id: string, status: "NEW" | "CONTACTED" | "ARCHIVED") => {
    startTransition(async () => {
      await updateContactInquiryStatus(id, status);
      showToast("Status inquiry diperbarui");
      router.refresh();
    });
  };

  const handleDeleteInquiry = (id: string) => {
    if (!confirm("Hapus inquiry ini?")) return;
    startTransition(async () => {
      await deleteContactInquiry(id);
      showToast("Inquiry dihapus");
      router.refresh();
    });
  };

  const filteredInquiries = useMemo(() => {
    return initialInquiries.filter((inq) => {
      if (statusFilter !== "ALL" && inq.status !== statusFilter) return false;
      const isQuiz = inq.company === "Landing Page Quiz";
      const isNewsletter = inq.company === "Footer Newsletter";
      if (sourceFilter === "QUIZ" && !isQuiz) return false;
      if (sourceFilter === "NEWSLETTER" && !isNewsletter) return false;
      if (sourceFilter === "FORM" && (isQuiz || isNewsletter)) return false;
      return true;
    });
  }, [initialInquiries, statusFilter, sourceFilter]);

  const handleExportCsv = () => {
    const headers = ["Date", "Source", "Status", "Name", "Company", "Email", "WhatsApp", "Area", "Interests", "Details"];
    const escapeCsv = (val: string) => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const rows = filteredInquiries.map((inq) => [
      new Date(inq.createdAt).toISOString(),
      inq.company === "Landing Page Quiz"
        ? "OOH Mix Quiz"
        : inq.company === "Footer Newsletter"
          ? "Footer Newsletter"
          : "Contact Form",
      inq.status,
      inq.name,
      inq.company,
      inq.email,
      inq.whatsapp,
      inq.preferredArea,
      inq.interests,
      inq.campaignNeeds,
    ].map(escapeCsv).join(","));
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ming-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const effectiveWidth = device === "desktop" ? `${100 / scale}%` : "390px";

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold shadow-2xl ${
            feedback.type === "error" ? "bg-rose-600 text-white" : "bg-[#00b2be] text-white"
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
            CMS CONTACT US
          </p>
          <h1 className="text-2xl font-bold text-white">Contact Us (/contact)</h1>
          <p className="text-xs text-zinc-400">
            Kelola konten halaman Contact Us beserta daftar pesan inquiry yang masuk.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center rounded-xl border border-white/10 bg-black/40 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setMode("editor")}
              className={`rounded-lg px-3 py-1.5 transition-colors ${
                mode === "editor" ? "bg-[#00b2be] text-white" : "text-zinc-400 hover:text-white"
              }`}
            >
              Editor Halaman
            </button>
            <button
              type="button"
              onClick={() => setMode("leads")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-colors ${
                mode === "leads" ? "bg-[#ffcf00] text-black font-bold" : "text-zinc-400 hover:text-white"
              }`}
            >
              <Inbox className="h-3.5 w-3.5" />
              Inquiry Leads ({initialInquiries.length})
            </button>
          </div>

          {mode === "editor" && (
            <>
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
                href="/contact"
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
            </>
          )}
        </div>
      </div>

      {/* MODE 1: PAGE EDITOR + LIVE PREVIEW */}
      {mode === "editor" && (
        <div
          className={
            livePreviewOpen
              ? "grid gap-6 xl:grid-cols-[minmax(440px,0.9fr)_minmax(0,1.1fr)] items-start"
              : "space-y-4"
          }
        >
          <div className="space-y-4">
            <SectionBulkControls
              onExpandAll={expandAll}
              onCollapseAll={collapseAll}
              activeLabel={activeSection.label}
            />

            {/* 1. Hero Banner */}
            <CollapsibleSection
              number={1}
              title="Hero Banner & Yellow Ribbon"
              isOpen={Boolean(openSections[1])}
              isActive={activeSection.selector === ".contact-hero"}
              onToggle={() => toggleSection(1)}
              onFocusSection={() => focusSection(".contact-hero", "1. Hero Banner")}
            >
              <div className="grid gap-3 md:grid-cols-2">
                <FieldInput
                  label="Hero Title Line 1 (EN)"
                  value={form.heroTitleEn}
                  onChange={(v) => setForm({ ...form, heroTitleEn: v })}
                />
                <FieldInput
                  label="Hero Title Line 1 (ID)"
                  value={form.heroTitleId}
                  onChange={(v) => setForm({ ...form, heroTitleId: v })}
                />
                <FieldInput
                  label="Yellow Ribbon Text (EN)"
                  value={form.heroEmphasisEn}
                  onChange={(v) => setForm({ ...form, heroEmphasisEn: v })}
                />
                <FieldInput
                  label="Yellow Ribbon Text (ID)"
                  value={form.heroEmphasisId}
                  onChange={(v) => setForm({ ...form, heroEmphasisId: v })}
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
              <div className="grid gap-3 md:grid-cols-2">
                <FieldInput
                  label="Hero CTA Button (EN)"
                  value={form.heroCtaLabelEn}
                  onChange={(v) => setForm({ ...form, heroCtaLabelEn: v })}
                />
                <FieldInput
                  label="Hero CTA Button (ID)"
                  value={form.heroCtaLabelId}
                  onChange={(v) => setForm({ ...form, heroCtaLabelId: v })}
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

            {/* 2. Let's Connect & 3 Steps */}
            <CollapsibleSection
              number={2}
              title="Let's Connect & 3 Steps (01–03)"
              isOpen={Boolean(openSections[2])}
              isActive={activeSection.selector === "#contact-form"}
              onToggle={() => toggleSection(2)}
              onFocusSection={() => focusSection("#contact-form", "2. Let's Connect & Form")}
            >
              <div className="grid gap-3 md:grid-cols-2">
                <FieldInput
                  label="Eyebrow (EN)"
                  value={form.connectEyebrowEn}
                  onChange={(v) => setForm({ ...form, connectEyebrowEn: v })}
                />
                <FieldInput
                  label="Eyebrow (ID)"
                  value={form.connectEyebrowId}
                  onChange={(v) => setForm({ ...form, connectEyebrowId: v })}
                />
                <FieldInput
                  label="Heading (EN)"
                  value={form.connectTitleEn}
                  onChange={(v) => setForm({ ...form, connectTitleEn: v })}
                />
                <FieldInput
                  label="Heading (ID)"
                  value={form.connectTitleId}
                  onChange={(v) => setForm({ ...form, connectTitleId: v })}
                />
                <FieldInput
                  label="Teal Emphasis (EN)"
                  value={form.connectEmphasisEn}
                  onChange={(v) => setForm({ ...form, connectEmphasisEn: v })}
                />
                <FieldInput
                  label="Teal Emphasis (ID)"
                  value={form.connectEmphasisId}
                  onChange={(v) => setForm({ ...form, connectEmphasisId: v })}
                />
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <FieldTextarea
                  label="Intro Description (EN)"
                  value={form.connectDescEn}
                  onChange={(v) => setForm({ ...form, connectDescEn: v })}
                />
                <FieldTextarea
                  label="Intro Description (ID)"
                  value={form.connectDescId}
                  onChange={(v) => setForm({ ...form, connectDescId: v })}
                />
              </div>

              <div className="space-y-3 border-t border-white/10 pt-3">
                <p className="text-xs font-bold text-[#00b2be]">3 Langkah Bernomor</p>
                {steps.map((step, idx) => (
                  <div key={step.num} className="rounded-xl border border-white/10 bg-black/30 p-3 space-y-2">
                    <span className="text-xs font-bold text-[#ffcf00]">Step {step.num}</span>
                    <div className="grid gap-2 md:grid-cols-2">
                      <FieldInput
                        label="Title (EN)"
                        value={step.titleEn}
                        onChange={(v) => updateStep(idx, "titleEn", v)}
                      />
                      <FieldInput
                        label="Title (ID)"
                        value={step.titleId}
                        onChange={(v) => updateStep(idx, "titleId", v)}
                      />
                      <FieldInput
                        label="Description (EN)"
                        value={step.descEn}
                        onChange={(v) => updateStep(idx, "descEn", v)}
                      />
                      <FieldInput
                        label="Description (ID)"
                        value={step.descId}
                        onChange={(v) => updateStep(idx, "descId", v)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CollapsibleSection>

            {/* 3. Form Settings & 3 Bottom Highlights */}
            <CollapsibleSection
              number={3}
              title="Form Settings & 3 Bottom Highlights"
              isOpen={Boolean(openSections[3])}
              isActive={activeSection.selector === ".contact-highlights-section"}
              onToggle={() => toggleSection(3)}
              onFocusSection={() =>
                focusSection(".contact-highlights-section", "3. Form & Highlights")
              }
            >
              <div className="grid gap-3 md:grid-cols-2">
                <FieldInput
                  label="Form Card Title (EN)"
                  value={form.formTitleEn}
                  onChange={(v) => setForm({ ...form, formTitleEn: v })}
                />
                <FieldInput
                  label="Form Card Title (ID)"
                  value={form.formTitleId}
                  onChange={(v) => setForm({ ...form, formTitleId: v })}
                />
                <FieldInput
                  label="Submit Button Label (EN)"
                  value={form.submitLabelEn}
                  onChange={(v) => setForm({ ...form, submitLabelEn: v })}
                />
                <FieldInput
                  label="Submit Button Label (ID)"
                  value={form.submitLabelId}
                  onChange={(v) => setForm({ ...form, submitLabelId: v })}
                />
              </div>
              <FieldInput
                label="Preferred Area Options (pisahkan dengan koma)"
                value={form.areaOptions}
                onChange={(v) => setForm({ ...form, areaOptions: v })}
              />

              <div className="space-y-3 border-t border-white/10 pt-3">
                <p className="text-xs font-bold text-[#00b2be]">3 Highlight Bawah</p>
                {highlights.map((item, idx) => (
                  <div key={idx} className="rounded-xl border border-white/10 bg-black/30 p-3 space-y-2">
                    <span className="text-xs font-bold text-white">Kolom {idx + 1}</span>
                    <div className="grid gap-2 md:grid-cols-2">
                      <FieldInput
                        label="Title (EN)"
                        value={item.titleEn}
                        onChange={(v) => updateHighlight(idx, "titleEn", v)}
                      />
                      <FieldInput
                        label="Title (ID)"
                        value={item.titleId}
                        onChange={(v) => updateHighlight(idx, "titleId", v)}
                      />
                      <FieldInput
                        label="Desc (EN)"
                        value={item.descEn}
                        onChange={(v) => updateHighlight(idx, "descEn", v)}
                      />
                      <FieldInput
                        label="Desc (ID)"
                        value={item.descId}
                        onChange={(v) => updateHighlight(idx, "descId", v)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CollapsibleSection>

            {/* 4. SEO Metadata */}
            <CollapsibleSection
              number={4}
              title="SEO Metadata"
              isOpen={Boolean(openSections[4])}
              isActive={activeSection.selector === "seo"}
              onToggle={() => toggleSection(4)}
              onFocusSection={() => focusSection("seo", "4. SEO Metadata")}
            >
              <div className="grid gap-3 md:grid-cols-2">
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
                <div className="flex items-center gap-2 min-w-0">
                  <Eye className="h-4 w-4 text-[#00b2be] shrink-0" />
                  <span className="text-xs font-bold text-white truncate">
                    Live Preview: Contact Us (/contact)
                  </span>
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

              <div ref={scrollContainerRef} className="flex-1 overflow-auto bg-zinc-900/60 p-3">
                <div
                  className={`mx-auto bg-white shadow-xl overflow-hidden ${
                    device === "mobile"
                      ? "rounded-[24px] border-4 border-zinc-800 w-[390px]"
                      : "w-full rounded-lg"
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
                    <ContactUsView
                      config={form}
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
      )}

      {/* MODE 2: INQUIRY LEADS */}
      {mode === "leads" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-zinc-900/80 p-4">
            <div className="flex flex-wrap items-center gap-2">
              {["ALL", "NEW", "CONTACTED", "ARCHIVED"].map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    statusFilter === status
                      ? "bg-[#00b2be] text-white"
                      : "bg-black/40 text-zinc-400 hover:text-white"
                  }`}
                >
                  {status}
                </button>
              ))}
              <span className="mx-1 h-4 w-px bg-white/10" aria-hidden="true" />
              {[
                { key: "ALL" as const, label: "Semua Sumber" },
                { key: "QUIZ" as const, label: "OOH Mix Quiz" },
                { key: "FORM" as const, label: "Contact Form" },
                { key: "NEWSLETTER" as const, label: "Newsletter" },
              ].map((src) => (
                <button
                  key={src.key}
                  type="button"
                  onClick={() => setSourceFilter(src.key)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    sourceFilter === src.key
                      ? "bg-[#ffcf00] text-black"
                      : "bg-black/40 text-zinc-400 hover:text-white"
                  }`}
                >
                  {src.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => router.refresh()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-black/40 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-white/10"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Refresh
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                disabled={filteredInquiries.length === 0}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#00b2be]/40 bg-[#00b2be]/15 px-3 py-1.5 text-xs font-semibold text-[#00b2be] hover:bg-[#00b2be] hover:text-white disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5" /> Export CSV
              </button>
            </div>
          </div>

          {filteredInquiries.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-zinc-900/40 p-12 text-center">
              <Inbox className="mx-auto h-10 w-10 text-zinc-600 mb-3" />
              <p className="text-sm font-semibold text-white">Belum ada inquiry masuk</p>
              <p className="text-xs text-zinc-400 mt-1">
                Pesan dari form /contact dan OOH Mix Quiz di landing page akan otomatis tampil di sini.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredInquiries.map((inq) => {
                const isQuiz = inq.company === "Landing Page Quiz";
                const isNewsletter = inq.company === "Footer Newsletter";
                const waHref = formatWhatsappHref(inq.whatsapp);
                return (
                <div
                  key={inq.id}
                  className="rounded-2xl border border-white/10 bg-zinc-900/90 p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-white">{inq.name}</h3>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                            isQuiz
                              ? "bg-[#ffcf00]/20 text-[#ffcf00]"
                              : isNewsletter
                                ? "bg-emerald-500/20 text-emerald-300"
                                : "bg-[#00b2be]/20 text-[#00b2be]"
                          }`}
                        >
                          {isQuiz ? "OOH Mix Quiz" : isNewsletter ? "Newsletter" : "Contact Form"}
                        </span>
                      </div>
                      <p className="text-xs text-[#00b2be] font-semibold mt-0.5">{inq.company}</p>
                    </div>
                    <select
                      value={inq.status}
                      onChange={(e) =>
                        handleStatusChange(inq.id, e.target.value as "NEW" | "CONTACTED" | "ARCHIVED")
                      }
                      className="rounded-lg border border-white/15 bg-black/50 px-2.5 py-1 text-xs font-bold text-white outline-none"
                    >
                      <option value="NEW">NEW</option>
                      <option value="CONTACTED">CONTACTED</option>
                      <option value="ARCHIVED">ARCHIVED</option>
                    </select>
                  </div>

                  <div className="flex flex-wrap gap-3 text-xs text-zinc-300">
                    <span className="inline-flex items-center gap-1">
                      <Mail className="h-3.5 w-3.5 text-[#ffcf00]" /> {inq.email}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Phone className="h-3.5 w-3.5 text-[#00b2be]" /> {inq.whatsapp}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {inq.preferredArea && inq.preferredArea !== "-" && (
                      <span className="rounded-full bg-[#00b2be]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#00b2be]">
                        Area: {inq.preferredArea}
                      </span>
                    )}
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-200">
                      {inq.interests}
                    </span>
                  </div>

                  <p className="whitespace-pre-line rounded-xl border border-white/10 bg-black/30 p-3 text-xs text-zinc-300 leading-relaxed">
                    {inq.campaignNeeds}
                  </p>

                  <div className="flex items-center justify-between pt-1 text-[11px] text-zinc-500">
                    <span>{new Date(inq.createdAt).toLocaleString()}</span>
                    <div className="flex items-center gap-3">
                      {waHref && (
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-emerald-400 hover:text-emerald-300"
                        >
                          <MessageCircle className="h-3.5 w-3.5" /> Chat WA
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteInquiry(inq.id)}
                        className="inline-flex items-center gap-1 text-rose-400 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Hapus
                      </button>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      <MediaPickerModal
        isOpen={mediaOpen}
        title="Pilih Hero Image Contact Us"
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
