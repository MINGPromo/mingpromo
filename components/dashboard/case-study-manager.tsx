"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  Pencil,
  Trash2,
  Save,
  FileText,
  ExternalLink,
  FolderOpen,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Globe,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import {
  createCaseStudy,
  updateCaseStudy,
  deleteCaseStudy,
} from "@/app/actions/case-studies";
import { MediaPickerModal } from "@/components/dashboard/media-picker-modal";
import { RichTextEditor } from "@/components/dashboard/rich-text-editor";
import { toEditorHtml } from "@/lib/post-content";

interface SolutionOption {
  id: string;
  slug: string;
  badgeText: string;
}

interface ProductOption {
  id: string;
  nameEn: string;
  nameId?: string;
  slug: string | null;
  solutionPageId: string;
}

interface AuthorOption {
  id: string;
  name: string | null;
  email: string;
}

interface CaseStudyRecord {
  id: string;
  productId: string;
  slug: string | null;
  clientName: string;
  titleEn: string;
  titleId: string;
  descriptionEn: string;
  descriptionId: string;
  imageUrl: string;
  href: string;
  content?: string | null;
  authorId?: string | null;
  author?: { id: string; name: string | null; email?: string } | null;
  seoTitleEn?: string | null;
  seoDescriptionEn?: string | null;
  storyLeadEn?: string | null;
  challengeBodyEn?: string | null;
  solutionBodyEn?: string | null;
  outcomesDescEn?: string | null;
  isActive: boolean;
  createdAt?: string | Date;
  product?: {
    id: string;
    nameEn: string;
    nameId?: string;
    slug: string | null;
    solutionPageId: string;
    solutionPage?: {
      id: string;
      slug: string;
      badgeText: string;
    } | null;
  } | null;
}

interface CaseStudyFormState {
  title: string;
  slug: string;
  clientName: string;
  content: string;
  excerpt: string;
  coverImage: string;
  seoTitle: string;
  seoDescription: string;
  authorId: string;
  solutionPageId: string;
  productId: string;
  isActive: boolean;
}

interface LocalDraftPayload {
  savedAt: string;
  data: CaseStudyFormState;
}

function getDraftStorageKey(id: string | null) {
  return `ming_case_study_draft_${id || "new"}`;
}

function buildLegacyFallbackHtml(cs: CaseStudyRecord): string {
  if (cs.content && cs.content.trim()) return cs.content;
  const blocks: string[] = [];
  if (cs.storyLeadEn || cs.descriptionEn) {
    blocks.push(`<p>${cs.storyLeadEn || cs.descriptionEn}</p>`);
  }
  if (cs.challengeBodyEn) {
    blocks.push(`<h2>Challenge</h2><p>${cs.challengeBodyEn}</p>`);
  }
  if (cs.solutionBodyEn) {
    blocks.push(`<h2>Solution</h2><p>${cs.solutionBodyEn}</p>`);
  }
  if (cs.outcomesDescEn) {
    blocks.push(`<h2>Outcomes</h2><p>${cs.outcomesDescEn}</p>`);
  }
  return blocks.join("");
}

export function CaseStudyManager({
  initialCaseStudies,
  solutions = [],
  products = [],
  authors = [],
}: {
  initialCaseStudies: CaseStudyRecord[];
  solutions?: SolutionOption[];
  products?: ProductOption[];
  authors?: AuthorOption[];
}) {
  const router = useRouter();
  const defaultAuthorId = authors.length > 0 ? authors[0].id : "";

  const emptyForm = useMemo<CaseStudyFormState>(
    () => ({
      title: "",
      slug: "",
      clientName: "",
      content: "",
      excerpt: "",
      coverImage: "",
      seoTitle: "",
      seoDescription: "",
      authorId: defaultAuthorId,
      solutionPageId: "",
      productId: "",
      isActive: true,
    }),
    [defaultAuthorId]
  );

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isCoverPickerOpen, setIsCoverPickerOpen] = useState(false);
  const [isInlinePickerOpen, setIsInlinePickerOpen] = useState(false);
  const [isSeoOpen, setIsSeoOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [slugLocked, setSlugLocked] = useState(false);
  const [formData, setFormData] = useState<CaseStudyFormState>(emptyForm);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [restorableDraft, setRestorableDraft] = useState<LocalDraftPayload | null>(null);
  const [lastAutosavedAt, setLastAutosavedAt] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [solutionFilter, setSolutionFilter] = useState("");
  const [productFilter, setProductFilter] = useState("");

  const filterProductOptions = useMemo(
    () =>
      solutionFilter
        ? products.filter((p) => p.solutionPageId === solutionFilter)
        : products,
    [products, solutionFilter]
  );

  const filteredCaseStudies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return initialCaseStudies.filter((cs) => {
      if (statusFilter === "published" && !cs.isActive) return false;
      if (statusFilter === "draft" && cs.isActive) return false;
      const solId = cs.product?.solutionPageId || "";
      if (solutionFilter === "__none__" && solId) return false;
      if (solutionFilter && solutionFilter !== "__none__" && solId !== solutionFilter) return false;
      if (productFilter && cs.productId !== productFilter) return false;
      if (q) {
        const hay = `${cs.titleEn} ${cs.titleId || ""} ${cs.clientName} ${cs.slug || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [initialCaseStudies, searchQuery, statusFilter, solutionFilter, productFilter]);

  const hasActiveFilter = Boolean(
    searchQuery.trim() || statusFilter !== "all" || solutionFilter || productFilter
  );

  const resetFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setSolutionFilter("");
    setProductFilter("");
  };

  const slugify = (val: string) =>
    val
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === formData.productId) || null,
    [products, formData.productId]
  );
  const selectedSolution = useMemo(
    () => solutions.find((s) => s.id === formData.solutionPageId) || null,
    [solutions, formData.solutionPageId]
  );

  const livePreviewHref = useMemo(() => {
    const csSlug = formData.slug || "case-study-slug";
    return `/case-study/${csSlug}`;
  }, [formData.slug]);

  useEffect(() => {
    if (!isEditorOpen) return;
    const key = getDraftStorageKey(editingId);
    const timer = window.setTimeout(() => {
      try {
        const hasMeaningfulContent =
          formData.title.trim().length > 0 ||
          formData.content.trim().length > 0 ||
          formData.excerpt.trim().length > 0;
        if (!hasMeaningfulContent) return;
        const payload: LocalDraftPayload = {
          savedAt: new Date().toISOString(),
          data: formData,
        };
        window.localStorage.setItem(key, JSON.stringify(payload));
        setLastAutosavedAt(new Date().toLocaleTimeString());
      } catch {
        // Ignore storage quota errors
      }
    }, 900);
    return () => window.clearTimeout(timer);
  }, [formData, isEditorOpen, editingId]);

  const checkDraftForKey = (id: string | null) => {
    try {
      const raw = window.localStorage.getItem(getDraftStorageKey(id));
      if (!raw) {
        setRestorableDraft(null);
        return;
      }
      const parsed = JSON.parse(raw) as LocalDraftPayload;
      if (parsed?.data) {
        setRestorableDraft(parsed);
      }
    } catch {
      setRestorableDraft(null);
    }
  };

  const clearDraftForKey = (id: string | null) => {
    try {
      window.localStorage.removeItem(getDraftStorageKey(id));
    } catch {
      // ignore
    }
    setRestorableDraft(null);
  };

  const openCreate = () => {
    setEditingId(null);
    setSlugLocked(false);
    setFormData(emptyForm);
    setErrorMessage("");
    setLastAutosavedAt(null);
    setIsSeoOpen(false);
    checkDraftForKey(null);
    setIsEditorOpen(true);
  };

  const openEdit = (cs: CaseStudyRecord) => {
    setEditingId(cs.id);
    setSlugLocked(true);
    setErrorMessage("");
    setLastAutosavedAt(null);
    const solutionId = cs.product?.solutionPageId || "";
    const initialHtml = toEditorHtml(buildLegacyFallbackHtml(cs));
    setFormData({
      title: cs.titleEn,
      slug: cs.slug || "",
      clientName: cs.clientName || "",
      content: initialHtml,
      excerpt: cs.descriptionEn || "",
      coverImage: cs.imageUrl || "",
      seoTitle: cs.seoTitleEn || "",
      seoDescription: cs.seoDescriptionEn || "",
      authorId: cs.authorId || defaultAuthorId,
      solutionPageId: solutionId,
      productId: cs.productId || "",
      isActive: cs.isActive,
    });
    setIsSeoOpen(Boolean(cs.seoTitleEn || cs.seoDescriptionEn));
    checkDraftForKey(cs.id);
    setIsEditorOpen(true);
  };

  const handleCloseEditor = () => {
    setIsEditorOpen(false);
    setErrorMessage("");
    setRestorableDraft(null);
  };

  const handleTitleChange = (title: string) => {
    setFormData((prev) => ({
      ...prev,
      title,
      slug: slugLocked ? prev.slug : slugify(title),
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!formData.title.trim()) {
      setErrorMessage("Case study title is required.");
      return;
    }
    if (!formData.productId) {
      setErrorMessage("Please select Solution Category and Specific Product.");
      return;
    }

    const finalSlug = slugify(formData.slug || formData.title);
    if (!finalSlug) {
      setErrorMessage("A valid URL slug is required.");
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        slug: finalSlug,
        clientName: formData.clientName.trim() || "MING Client",
        titleEn: formData.title.trim(),
        titleId: formData.title.trim(),
        descriptionEn: formData.excerpt.trim() || formData.title.trim(),
        descriptionId: formData.excerpt.trim() || formData.title.trim(),
        imageUrl: formData.coverImage.trim() || "/assets/media/eco-the-roadside.webp",
        href: "/#contact",
        seoTitleEn: formData.seoTitle.trim() || null,
        seoTitleId: formData.seoTitle.trim() || null,
        seoDescriptionEn: formData.seoDescription.trim() || null,
        seoDescriptionId: formData.seoDescription.trim() || null,
        content: formData.content,
        authorId: formData.authorId || null,
        isActive: formData.isActive,
      };

      const res = editingId
        ? await updateCaseStudy(editingId, formData.productId, payload)
        : await createCaseStudy(formData.productId, payload);

      if (res.success) {
        clearDraftForKey(editingId);
        setIsEditorOpen(false);
        router.refresh();
      } else {
        setErrorMessage("Failed to save case study.");
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to save case study.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this case study?")) return;
    await deleteCaseStudy(id);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      {!isEditorOpen && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white mb-1">Case Studies</h1>
            <p className="text-gray-400 text-sm">
              Manage client case studies with the same rich editorial workflow as Insight/Blog.
            </p>
          </div>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 px-4 py-2.5 bg-brand text-black font-semibold rounded-xl hover:bg-brand/90 transition-colors cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            New Case Study
          </button>
        </div>
      )}

      {/* Filter Bar */}
      {!isEditorOpen && initialCaseStudies.length > 0 && (
        <div className="bg-zinc-900/90 border border-white/10 rounded-2xl p-4 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="relative md:col-span-5">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari judul, client, atau slug..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-white/10 bg-black/40 text-sm text-white placeholder:text-gray-500 outline-none focus:border-brand transition"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "all" | "published" | "draft")}
              className="md:col-span-2 px-3.5 py-2.5 rounded-xl border border-white/10 bg-black/40 text-sm text-white outline-none focus:border-brand transition"
            >
              <option value="all">Semua Status</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
            <select
              value={solutionFilter}
              onChange={(e) => {
                setSolutionFilter(e.target.value);
                setProductFilter("");
              }}
              className="md:col-span-2 px-3.5 py-2.5 rounded-xl border border-white/10 bg-black/40 text-sm text-white outline-none focus:border-brand transition"
            >
              <option value="">Semua Solution</option>
              {solutions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.badgeText}
                </option>
              ))}
            </select>
            <select
              value={productFilter}
              onChange={(e) => setProductFilter(e.target.value)}
              className="md:col-span-3 px-3.5 py-2.5 rounded-xl border border-white/10 bg-black/40 text-sm text-white outline-none focus:border-brand transition"
            >
              <option value="">Semua Product</option>
              {filterProductOptions.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nameEn}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-400">
            <span>
              Menampilkan <strong className="text-white">{filteredCaseStudies.length}</strong> dari{" "}
              <strong className="text-white">{initialCaseStudies.length}</strong> case studies
            </span>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 text-brand hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Filter
              </button>
            )}
          </div>
        </div>
      )}

      {/* Case Studies List */}
      {!isEditorOpen ? (
        <div className="grid grid-cols-1 gap-4">
          {initialCaseStudies.length === 0 ? (
            <div className="text-center py-12 bg-zinc-900 border border-white/10 rounded-2xl">
              <FileText className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400">No case studies yet. Create your first case study!</p>
            </div>
          ) : filteredCaseStudies.length === 0 ? (
            <div className="text-center py-12 bg-zinc-900 border border-white/10 rounded-2xl space-y-3">
              <Search className="w-10 h-10 text-gray-600 mx-auto" />
              <p className="text-gray-400">Tidak ada case study yang cocok dengan filter.</p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-4 py-2 rounded-xl bg-white/10 text-sm text-white hover:bg-white/20 transition cursor-pointer"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            filteredCaseStudies.map((cs) => {
              const csSlug = cs.slug || cs.id;
              const liveUrl = `/case-study/${csSlug}`;

              return (
                <div
                  key={cs.id}
                  className="p-5 bg-zinc-900 border border-white/10 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-white/20 transition-colors"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    {cs.imageUrl ? (
                      <img
                        src={cs.imageUrl}
                        alt={cs.titleEn}
                        className="w-20 h-14 rounded-lg object-cover border border-white/10 shrink-0 hidden sm:block"
                      />
                    ) : (
                      <div className="w-20 h-14 rounded-lg bg-zinc-800 border border-white/10 hidden sm:flex items-center justify-center text-xs text-gray-500 shrink-0">
                        No Cover
                      </div>
                    )}
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-semibold text-white truncate">{cs.titleEn}</h3>
                        <span
                          className={`px-2 py-0.5 text-xs rounded-full font-medium ${
                            cs.isActive
                              ? "bg-green-500/10 text-green-400 border border-green-500/20"
                              : "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
                          }`}
                        >
                          {cs.isActive ? "Published" : "Draft"}
                        </span>
                        {cs.product?.solutionPage && (
                          <span className="px-2 py-0.5 text-xs rounded-full bg-brand/10 text-brand border border-brand/20 font-medium">
                            {cs.product.solutionPage.badgeText}
                          </span>
                        )}
                        {cs.product && (
                          <span className="px-2 py-0.5 text-xs rounded-full bg-white/5 text-gray-300 border border-white/10 font-medium">
                            {cs.product.nameEn}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-400 line-clamp-1">
                        {cs.descriptionEn || "No excerpt provided."}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 pt-1">
                        <span>Client: {cs.clientName || "-"}</span>
                        <span>•</span>
                        <span>By {cs.author?.name || "Admin"}</span>
                        {liveUrl && (
                          <>
                            <span>•</span>
                            <span className="font-mono text-gray-400">{liveUrl}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    {cs.isActive && liveUrl && (
                      <Link
                        href={liveUrl}
                        target="_blank"
                        className="p-2 text-gray-400 hover:text-brand hover:bg-white/5 rounded-lg transition-colors"
                        title="View Live Case Study"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Link>
                    )}
                    <button
                      onClick={() => openEdit(cs)}
                      className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors cursor-pointer"
                      title="Edit"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(cs.id)}
                      className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : (
        /* Editor Workspace (Matches Blog PostManager) */
        <form onSubmit={handleSave} className="space-y-6">
          {/* Top Sticky Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleCloseEditor}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm text-gray-300 hover:text-white bg-zinc-900 border border-white/10 rounded-xl transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
              <span
                className={`px-2.5 py-1 text-xs rounded-full font-medium ${
                  formData.isActive
                    ? "bg-green-500/10 text-green-400 border border-green-500/20"
                    : "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
                }`}
              >
                {formData.isActive ? "Published" : "Draft"}
              </span>
              {lastAutosavedAt && (
                <span className="text-xs text-gray-500 hidden md:inline">
                  Draft autosaved locally at {lastAutosavedAt}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {editingId && formData.isActive && formData.slug && formData.productId && (
                <Link
                  href={livePreviewHref}
                  target="_blank"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm text-gray-200 hover:text-white bg-zinc-900 border border-white/10 rounded-xl transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  View Live
                </Link>
              )}
              <button
                type="button"
                onClick={handleCloseEditor}
                className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="flex items-center gap-2 px-5 py-2 bg-brand text-black font-semibold rounded-xl hover:bg-brand/90 transition-colors cursor-pointer disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                {isSaving ? "Saving..." : editingId ? "Update Case Study" : "Publish Case Study"}
              </button>
            </div>
          </div>

          {/* Local Draft Recovery Banner */}
          {restorableDraft && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
              <span>
                Unsaved local draft found from{" "}
                <strong>{new Date(restorableDraft.savedAt).toLocaleString()}</strong>. Restore it?
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setFormData(restorableDraft.data);
                    setRestorableDraft(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-semibold text-black hover:bg-amber-300"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Restore Draft
                </button>
                <button
                  type="button"
                  onClick={() => clearDraftForKey(editingId)}
                  className="rounded-lg border border-amber-400/30 px-3 py-1.5 text-xs text-amber-200 hover:bg-amber-400/10"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {errorMessage && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {errorMessage}
            </div>
          )}

          {/* 2-Column Workspace */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Main Writing Column */}
            <div className="lg:col-span-8 space-y-5">
              {/* Title & Slug */}
              <div className="rounded-2xl border border-white/10 bg-zinc-900 p-5 space-y-3">
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  className="w-full bg-transparent text-2xl sm:text-3xl font-bold text-white placeholder-gray-600 focus:outline-none"
                  placeholder="Enter case study headline..."
                />
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10 text-xs text-gray-400">
                  <span className="font-mono text-gray-500">/case-study/</span>
                  <input
                    type="text"
                    required
                    value={formData.slug}
                    onChange={(e) => {
                      setSlugLocked(true);
                      setFormData((prev) => ({ ...prev, slug: e.target.value }));
                    }}
                    className="flex-1 min-w-[180px] bg-black/40 border border-white/10 rounded-lg px-2.5 py-1 text-white font-mono text-xs focus:outline-none focus:border-brand/50"
                    placeholder="case-study-url-slug"
                  />
                </div>
              </div>

              {/* CKEditor 5 Rich Text Editor */}
              <div className="rounded-2xl border border-white/10 bg-zinc-900 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-gray-400">Visual Editor (CKEditor 5)</span>
                  <button
                    type="button"
                    onClick={() => setIsInlinePickerOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-black/40 px-3 py-1.5 text-xs font-medium text-gray-200 hover:bg-white/10 transition-colors"
                  >
                    <FolderOpen className="w-3.5 h-3.5 text-brand" />
                    Insert Image from Media Library
                  </button>
                </div>

                <RichTextEditor
                  value={formData.content}
                  onChange={(html) => setFormData((prev) => ({ ...prev, content: html }))}
                  placeholder="Write your case study story, campaign strategy, execution, and results..."
                />
              </div>
            </div>

            {/* Right Publishing Sidebar */}
            <div className="lg:col-span-4 space-y-5">
              {/* Publish Settings */}
              <div className="rounded-2xl border border-white/10 bg-zinc-900 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold text-white">Visibility</div>
                    <div className="text-xs text-gray-400">
                      {formData.isActive ? "Visible on public case study page" : "Saved as draft"}
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, isActive: e.target.checked }))
                      }
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-zinc-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand" />
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">
                    Solution Category <span className="text-red-400">*</span>
                  </label>
                  <select
                    value={formData.solutionPageId}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        solutionPageId: e.target.value,
                        productId: "",
                      }))
                    }
                    className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand/50"
                  >
                    <option value="">Select Solution Category...</option>
                    {solutions.map((sol) => (
                      <option key={sol.id} value={sol.id}>
                        {sol.badgeText}
                      </option>
                    ))}
                  </select>
                </div>

                {(() => {
                  const availableProducts = products.filter(
                    (p) => p.solutionPageId === formData.solutionPageId
                  );
                  const isDisabled = !formData.solutionPageId || availableProducts.length === 0;
                  return (
                    <div>
                      <label className="block text-xs font-medium text-gray-400 mb-1.5">
                        Specific Product <span className="text-red-400">*</span>
                      </label>
                      <select
                        value={isDisabled ? "" : formData.productId}
                        disabled={isDisabled}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, productId: e.target.value }))
                        }
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand/50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {!formData.solutionPageId ? (
                          <option value="">Please select solution category first</option>
                        ) : availableProducts.length === 0 ? (
                          <option value="">No products in {selectedSolution?.badgeText}</option>
                        ) : (
                          <>
                            <option value="">Select Product...</option>
                            {availableProducts.map((prod) => (
                              <option key={prod.id} value={prod.id}>
                                {prod.nameEn}
                              </option>
                            ))}
                          </>
                        )}
                      </select>
                      {!formData.solutionPageId && (
                        <p className="mt-1 text-[11px] text-amber-300/80">
                          Please select solution category first
                        </p>
                      )}
                    </div>
                  );
                })()}

                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">Author</label>
                  <select
                    value={formData.authorId}
                    onChange={(e) => setFormData((prev) => ({ ...prev, authorId: e.target.value }))}
                    className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand/50"
                  >
                    {authors.map((author) => (
                      <option key={author.id} value={author.id}>
                        {author.name || author.email}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">
                    Client Name <span className="text-gray-500">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={formData.clientName}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, clientName: e.target.value }))
                    }
                    placeholder="e.g. Samsung Indonesia"
                    className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand/50"
                  />
                </div>
              </div>

              {/* Cover Image */}
              <div className="rounded-2xl border border-white/10 bg-zinc-900 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold text-white">Cover Image</label>
                  {formData.coverImage && (
                    <button
                      type="button"
                      onClick={() => setFormData((prev) => ({ ...prev, coverImage: "" }))}
                      className="inline-flex items-center gap-1 text-xs text-red-400 hover:text-red-300"
                    >
                      <X className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  )}
                </div>

                {formData.coverImage ? (
                  <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-white/10 bg-black">
                    <img
                      src={formData.coverImage}
                      alt="Cover preview"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="aspect-video w-full rounded-xl border border-dashed border-white/15 bg-black/40 flex flex-col items-center justify-center text-xs text-gray-500">
                    No cover image selected
                  </div>
                )}

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={formData.coverImage}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, coverImage: e.target.value }))
                    }
                    placeholder="/uploads/... or https://..."
                    className="flex-1 min-w-0 bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-brand/50"
                  />
                  <button
                    type="button"
                    onClick={() => setIsCoverPickerOpen(true)}
                    className="px-3 py-2 bg-zinc-800 hover:bg-zinc-700 text-gray-200 border border-white/10 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <FolderOpen className="w-3.5 h-3.5 text-brand" />
                    Media
                  </button>
                </div>
              </div>

              {/* Excerpt */}
              <div className="rounded-2xl border border-white/10 bg-zinc-900 p-5 space-y-2">
                <label className="block text-sm font-semibold text-white">Excerpt</label>
                <textarea
                  rows={3}
                  value={formData.excerpt}
                  onChange={(e) => setFormData((prev) => ({ ...prev, excerpt: e.target.value }))}
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-brand/50"
                  placeholder="Short summary shown on case study cards..."
                />
              </div>

              {/* SEO Metadata Collapsible */}
              <div className="rounded-2xl border border-white/10 bg-zinc-900 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setIsSeoOpen((prev) => !prev)}
                  className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-white/[0.02] transition-colors"
                >
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-white">
                    <Globe className="w-4 h-4 text-brand" />
                    SEO Meta
                  </span>
                  {isSeoOpen ? (
                    <ChevronUp className="w-4 h-4 text-gray-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  )}
                </button>

                {isSeoOpen && (
                  <div className="px-5 pb-5 space-y-3 border-t border-white/10 pt-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-400 mb-1">
                        SEO Title
                      </label>
                      <input
                        type="text"
                        value={formData.seoTitle}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, seoTitle: e.target.value }))
                        }
                        placeholder="Defaults to case study title"
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand/50"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-400 mb-1">
                        Meta Description
                      </label>
                      <textarea
                        rows={3}
                        value={formData.seoDescription}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, seoDescription: e.target.value }))
                        }
                        placeholder="Defaults to excerpt"
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand/50"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </form>
      )}

      <MediaPickerModal
        isOpen={isCoverPickerOpen}
        onClose={() => setIsCoverPickerOpen(false)}
        onSelect={(url) => setFormData((prev) => ({ ...prev, coverImage: url }))}
      />

      <MediaPickerModal
        isOpen={isInlinePickerOpen}
        onClose={() => setIsInlinePickerOpen(false)}
        onSelect={(url) =>
          setFormData((prev) => ({
            ...prev,
            content: `${prev.content}<figure class="image"><img src="${url}" alt="" /></figure>`,
          }))
        }
      />
    </div>
  );
}
