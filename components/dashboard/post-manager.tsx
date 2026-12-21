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
import { createPost, updatePost, deletePost } from "@/app/actions/posts";
import { MediaPickerModal } from "@/components/dashboard/media-picker-modal";
import { RichTextEditor } from "@/components/dashboard/rich-text-editor";
import { toEditorHtml } from "@/lib/post-content";

interface SolutionProductOption {
  id: string;
  nameEn: string;
  nameId: string;
  slug: string | null;
}

interface SolutionOption {
  id: string;
  badgeText: string;
  slug: string;
  products?: SolutionProductOption[];
}

interface Post {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string | null;
  coverImage: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  published: boolean;
  solutionPageId?: string | null;
  solutionPage?: SolutionOption | null;
  solutionProductId?: string | null;
  solutionProduct?: SolutionProductOption | null;
  createdAt: Date;
  author: {
    id: string;
    name: string | null;
  };
}

interface User {
  id: string;
  name: string | null;
  email: string;
}

interface PostFormState {
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  coverImage: string;
  seoTitle: string;
  seoDescription: string;
  authorId: string;
  solutionPageId: string;
  solutionProductId: string;
  published: boolean;
}

interface LocalDraftPayload {
  savedAt: string;
  data: PostFormState;
}

function getDraftStorageKey(postId: string | null) {
  return `ming_blog_draft_${postId || "new"}`;
}

export function PostManager({
  initialPosts,
  authors,
  solutions = [],
}: {
  initialPosts: Post[];
  authors: User[];
  solutions?: SolutionOption[];
}) {
  const router = useRouter();
  const defaultAuthorId = authors.length > 0 ? authors[0].id : "";

  const emptyForm = useMemo<PostFormState>(
    () => ({
      title: "",
      slug: "",
      content: "",
      excerpt: "",
      coverImage: "",
      seoTitle: "",
      seoDescription: "",
      authorId: defaultAuthorId,
      solutionPageId: "",
      solutionProductId: "",
      published: true,
    }),
    [defaultAuthorId]
  );

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isCoverPickerOpen, setIsCoverPickerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [solutionFilter, setSolutionFilter] = useState("");
  const [productFilter, setProductFilter] = useState("");

  const allFilterProducts = useMemo(() => {
    if (solutionFilter && solutionFilter !== "__none__") {
      return solutions.find((s) => s.id === solutionFilter)?.products || [];
    }
    return solutions.flatMap((s) => s.products || []);
  }, [solutions, solutionFilter]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return initialPosts.filter((post) => {
      if (statusFilter === "published" && !post.published) return false;
      if (statusFilter === "draft" && post.published) return false;
      const solId = post.solutionPageId || "";
      if (solutionFilter === "__none__" && solId) return false;
      if (solutionFilter && solutionFilter !== "__none__" && solId !== solutionFilter) return false;
      if (productFilter && (post.solutionProductId || "") !== productFilter) return false;
      if (q) {
        const hay = `${post.title} ${post.slug}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [initialPosts, searchQuery, statusFilter, solutionFilter, productFilter]);

  const hasActiveFilter = Boolean(
    searchQuery.trim() || statusFilter !== "all" || solutionFilter || productFilter
  );

  const resetFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setSolutionFilter("");
    setProductFilter("");
  };
  const [isSeoOpen, setIsSeoOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Post | null>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<PostFormState>(emptyForm);
  const [baselineData, setBaselineData] = useState<PostFormState>(emptyForm);
  const [pendingDraft, setPendingDraft] = useState<LocalDraftPayload | null>(null);
  const [lastAutosavedAt, setLastAutosavedAt] = useState<string | null>(null);

  const isDirty = useMemo(
    () => isEditorOpen && JSON.stringify(formData) !== JSON.stringify(baselineData),
    [baselineData, formData, isEditorOpen]
  );

  // Warn before closing browser tab if there are unsaved changes
  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  // Debounced autosave to localStorage while editing
  useEffect(() => {
    if (!isDirty) return;
    const timer = window.setTimeout(() => {
      try {
        const savedAt = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        const payload: LocalDraftPayload = { savedAt, data: formData };
        localStorage.setItem(getDraftStorageKey(editingItem?.id || null), JSON.stringify(payload));
        setLastAutosavedAt(savedAt);
      } catch {
        // Ignore storage quota errors
      }
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [editingItem?.id, formData, isDirty]);

  const checkLocalDraft = (postId: string | null, initial: PostFormState) => {
    try {
      const raw = localStorage.getItem(getDraftStorageKey(postId));
      if (!raw) {
        setPendingDraft(null);
        return;
      }
      const parsed = JSON.parse(raw) as LocalDraftPayload;
      if (parsed?.data && JSON.stringify(parsed.data) !== JSON.stringify(initial)) {
        setPendingDraft(parsed);
      } else {
        setPendingDraft(null);
      }
    } catch {
      setPendingDraft(null);
    }
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const title = e.target.value;
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    setFormData((prev) => ({ ...prev, title, slug: editingItem ? prev.slug : slug }));
  };

  const openCreateEditor = () => {
    setEditingItem(null);
    setFormData(emptyForm);
    setBaselineData(emptyForm);
    setLastAutosavedAt(null);
    setIsSeoOpen(false);
    checkLocalDraft(null, emptyForm);
    setIsEditorOpen(true);
  };

  const openEditEditor = (item: Post) => {
    const initial: PostFormState = {
      title: item.title,
      slug: item.slug,
      content: toEditorHtml(item.content),
      excerpt: item.excerpt || "",
      coverImage: item.coverImage || "",
      seoTitle: item.seoTitle || "",
      seoDescription: item.seoDescription || "",
      authorId: item.author?.id || defaultAuthorId,
      solutionPageId: item.solutionPageId || "",
      solutionProductId: item.solutionProductId || "",
      published: item.published,
    };
    setEditingItem(item);
    setFormData(initial);
    setBaselineData(initial);
    setLastAutosavedAt(null);
    setIsSeoOpen(false);
    checkLocalDraft(item.id, initial);
    setIsEditorOpen(true);
  };

  const handleCloseEditor = () => {
    if (isDirty && !confirm("You have unsaved changes. Discard and go back?")) {
      return;
    }
    setIsEditorOpen(false);
    setPendingDraft(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.content.trim()) {
      alert("Please write some article content before saving.");
      return;
    }

    setLoading(true);
    const data = new FormData();
    data.append("title", formData.title);
    data.append("slug", formData.slug);
    data.append("content", formData.content);
    data.append("excerpt", formData.excerpt);
    data.append("coverImage", formData.coverImage);
    data.append("seoTitle", formData.seoTitle);
    data.append("seoDescription", formData.seoDescription);
    data.append("authorId", formData.authorId);
    data.append("solutionPageId", formData.solutionPageId);
    data.append("solutionProductId", formData.solutionPageId ? formData.solutionProductId : "");
    data.append("published", String(formData.published));

    try {
      if (editingItem) {
        await updatePost(editingItem.id, data);
      } else {
        await createPost(data);
      }
      try {
        localStorage.removeItem(getDraftStorageKey(editingItem?.id || null));
      } catch {
        // Ignore storage errors
      }
      setBaselineData(formData);
      setIsEditorOpen(false);
      setPendingDraft(null);
      router.refresh();
    } catch (error) {
      console.error("Failed to save post", error);
      alert("Failed to save post. Please check slug uniqueness and required fields.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this post?")) {
      await deletePost(id);
      router.refresh();
    }
  };

  const seoPreviewTitle = formData.seoTitle.trim() || formData.title.trim() || "Article Title";
  const seoPreviewDesc =
    formData.seoDescription.trim() ||
    formData.excerpt.trim() ||
    "Add an excerpt or SEO description to preview how this article appears on Google.";

  if (isEditorOpen) {
    return (
      <form onSubmit={handleSubmit} className="min-h-[calc(100vh-4rem)] flex flex-col">
        {/* Sticky Top Bar */}
        <div className="sticky top-0 z-30 -mx-4 sm:-mx-6 px-4 sm:px-6 py-3.5 mb-6 bg-zinc-950/90 backdrop-blur border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleCloseEditor}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                formData.published
                  ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                  : "bg-amber-500/15 text-amber-300 border-amber-500/30"
              }`}
            >
              {formData.published ? "Published" : "Draft"}
            </span>
            {lastAutosavedAt && (
              <span className="text-xs text-gray-500 hidden sm:inline">
                Autosaved locally at {lastAutosavedAt}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            {editingItem && formData.slug && (
              <Link
                href={`/blog/${formData.slug}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium text-gray-200 bg-zinc-900 border border-white/10 hover:bg-zinc-800 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                View Live
              </Link>
            )}
            <button
              type="button"
              onClick={handleCloseEditor}
              className="px-4 py-2 rounded-lg text-sm font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 bg-brand text-black rounded-lg text-sm font-bold hover:bg-white transition-colors inline-flex items-center gap-2 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {loading ? "Saving..." : editingItem ? "Update Post" : "Publish / Save"}
            </button>
          </div>
        </div>

        {/* Local Draft Restore Banner */}
        {pendingDraft && (
          <div className="mb-5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-amber-200">
              Unsaved local draft found (saved at {pendingDraft.savedAt}). Would you like to restore it?
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setFormData(pendingDraft.data);
                  setPendingDraft(null);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-400 text-black text-xs font-bold hover:bg-amber-300 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restore Draft
              </button>
              <button
                type="button"
                onClick={() => {
                  try {
                    localStorage.removeItem(getDraftStorageKey(editingItem?.id || null));
                  } catch {
                    // Ignore
                  }
                  setPendingDraft(null);
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-amber-200/80 hover:text-white hover:bg-white/5 transition-colors"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* 2-Column Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column (70%): Writing Canvas */}
          <div className="lg:col-span-8 space-y-4">
            <div className="rounded-2xl border border-white/10 bg-zinc-900/70 p-5 sm:p-6 space-y-3">
              <input
                type="text"
                required
                value={formData.title}
                onChange={handleTitleChange}
                placeholder="Write a compelling article title..."
                className="w-full bg-transparent border-0 p-0 text-2xl sm:text-3xl font-bold text-white placeholder:text-gray-600 focus:outline-none"
              />
              <div className="flex items-center gap-2 text-xs text-gray-400 pt-1 border-t border-white/10">
                <span className="text-gray-500 font-mono">/blog/</span>
                <input
                  type="text"
                  required
                  value={formData.slug}
                  onChange={(e) => setFormData((prev) => ({ ...prev, slug: e.target.value }))}
                  placeholder="article-url-slug"
                  className="flex-1 bg-transparent border-0 p-0 text-xs font-mono text-gray-200 focus:outline-none"
                />
              </div>
            </div>

            <RichTextEditor
              value={formData.content}
              onChange={(html) => setFormData((prev) => ({ ...prev, content: html }))}
              placeholder="Write your insight article here. Use the toolbar for headings, lists, quotes, tables, or insert images from Media Library..."
            />
          </div>

          {/* Right Column (30%): Settings Sidebar */}
          <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-20">
            {/* Status & Taxonomy */}
            <div className="rounded-2xl border border-white/10 bg-zinc-900 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-white">Visibility</p>
                  <p className="text-xs text-gray-400">
                    {formData.published ? "Visible on public /blog" : "Saved as private draft"}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={formData.published}
                  onClick={() => setFormData((prev) => ({ ...prev, published: !prev.published }))}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    formData.published ? "bg-emerald-500" : "bg-zinc-700"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      formData.published ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1.5">Solution Category</label>
                <select
                  value={formData.solutionPageId}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      solutionPageId: e.target.value,
                      solutionProductId: "",
                    }))
                  }
                  className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand/50"
                >
                  <option value="">General / All Solutions</option>
                  {solutions.map((sol) => (
                    <option key={sol.id} value={sol.id}>
                      {sol.badgeText}
                    </option>
                  ))}
                </select>
              </div>

              {(() => {
                const selectedSolution = solutions.find((sol) => sol.id === formData.solutionPageId);
                const availableProducts = selectedSolution?.products ?? [];
                const isDisabled = !formData.solutionPageId || availableProducts.length === 0;
                return (
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1.5">
                      Specific Product <span className="text-gray-500">(Optional)</span>
                    </label>
                    <select
                      value={isDisabled ? "" : formData.solutionProductId}
                      disabled={isDisabled}
                      onChange={(e) => setFormData((prev) => ({ ...prev, solutionProductId: e.target.value }))}
                      className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand/50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {!formData.solutionPageId ? (
                        <option value="">Please select solution category first</option>
                      ) : availableProducts.length === 0 ? (
                        <option value="">No products in {selectedSolution?.badgeText}</option>
                      ) : (
                        <>
                          <option value="">All products in {selectedSolution?.badgeText}</option>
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
                  onChange={(e) => setFormData((prev) => ({ ...prev, coverImage: e.target.value }))}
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
                placeholder="Short summary shown on insight cards..."
                className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand/50 resize-none"
              />
            </div>

            {/* SEO Accordion */}
            <div className="rounded-2xl border border-white/10 bg-zinc-900 overflow-hidden">
              <button
                type="button"
                onClick={() => setIsSeoOpen((prev) => !prev)}
                className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-white/[0.02] transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-brand" />
                  <span className="text-sm font-semibold text-white">SEO & Search Preview</span>
                </div>
                {isSeoOpen ? (
                  <ChevronUp className="w-4 h-4 text-gray-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-gray-400" />
                )}
              </button>

              {isSeoOpen && (
                <div className="px-5 pb-5 space-y-4 border-t border-white/10 pt-4">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <label className="text-gray-400">SEO Title</label>
                      <span className={formData.seoTitle.length > 60 ? "text-amber-400" : "text-gray-500"}>
                        {formData.seoTitle.length}/60
                      </span>
                    </div>
                    <input
                      type="text"
                      value={formData.seoTitle}
                      onChange={(e) => setFormData((prev) => ({ ...prev, seoTitle: e.target.value }))}
                      placeholder="Defaults to article title"
                      className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-brand/50"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <label className="text-gray-400">SEO Description</label>
                      <span className={formData.seoDescription.length > 160 ? "text-amber-400" : "text-gray-500"}>
                        {formData.seoDescription.length}/160
                      </span>
                    </div>
                    <textarea
                      rows={3}
                      value={formData.seoDescription}
                      onChange={(e) => setFormData((prev) => ({ ...prev, seoDescription: e.target.value }))}
                      placeholder="Defaults to excerpt"
                      className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-brand/50 resize-none"
                    />
                  </div>

                  <div className="rounded-xl bg-black/60 border border-white/10 p-3 space-y-1">
                    <p className="text-[11px] text-emerald-400 truncate">
                      mingpromo.com/blog/{formData.slug || "article-slug"}
                    </p>
                    <p className="text-sm font-medium text-sky-400 line-clamp-1">{seoPreviewTitle}</p>
                    <p className="text-xs text-gray-400 line-clamp-2">{seoPreviewDesc}</p>
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>

        <MediaPickerModal
          isOpen={isCoverPickerOpen}
          onClose={() => setIsCoverPickerOpen(false)}
          onSelect={(url) => setFormData((prev) => ({ ...prev, coverImage: url }))}
          title="Choose Cover Image"
        />
      </form>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Blog Posts</h1>
          <p className="text-gray-400">Manage news and insights with the visual CKEditor workspace.</p>
        </div>
        <button
          onClick={openCreateEditor}
          className="flex items-center gap-2 bg-brand text-black px-4 py-2.5 rounded-xl font-medium hover:bg-white transition-colors"
        >
          <Plus className="w-5 h-5" />
          New Post
        </button>
      </div>

      {initialPosts.length > 0 && (
        <div className="bg-zinc-900/90 border border-white/10 rounded-2xl p-4 space-y-3 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="relative md:col-span-5">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari judul artikel atau slug..."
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
              <option value="__none__">Tanpa Solution</option>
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
              {allFilterProducts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nameEn}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-400">
            <span>
              Menampilkan <strong className="text-white">{filteredPosts.length}</strong> dari{" "}
              <strong className="text-white">{initialPosts.length}</strong> artikel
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

      <div className="grid grid-cols-1 gap-4">
        {initialPosts.length > 0 && filteredPosts.length === 0 ? (
          <div className="text-center py-12 bg-zinc-900 border border-white/10 rounded-2xl space-y-3">
            <Search className="w-10 h-10 text-gray-600 mx-auto" />
            <p className="text-gray-400">Tidak ada artikel yang cocok dengan filter.</p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 rounded-xl bg-white/10 text-sm text-white hover:bg-white/20 transition cursor-pointer"
            >
              Reset Filter
            </button>
          </div>
        ) : (
        filteredPosts.map((post) => (
          <div
            key={post.id}
            className="bg-zinc-900 border border-white/10 rounded-2xl p-6 group hover:border-brand/30 transition-colors flex items-center justify-between gap-4"
          >
            <div className="flex items-start gap-4 min-w-0">
              <div className="w-12 h-12 bg-brand/10 rounded-lg flex items-center justify-center text-brand flex-shrink-0">
                <FileText className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <h3 className="text-xl font-bold text-white mb-1 truncate">{post.title}</h3>
                <div className="flex flex-wrap items-center gap-2.5 text-sm text-gray-400">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase border ${
                      post.published
                        ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                        : "bg-amber-500/15 text-amber-300 border-amber-500/30"
                    }`}
                  >
                    {post.published ? "Published" : "Draft"}
                  </span>
                  {post.solutionPage && (
                    <span className="rounded-full bg-[#00b2be]/15 border border-[#00b2be]/30 px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#00b2be]">
                      {post.solutionPage.badgeText}
                    </span>
                  )}
                  {post.solutionProduct && (
                    <span className="rounded-full bg-white/10 border border-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-gray-200">
                      {post.solutionProduct.nameEn}
                    </span>
                  )}
                  <span className="font-mono bg-white/5 px-2 py-0.5 rounded text-xs">{post.slug}</span>
                  <span>•</span>
                  <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                  <span>•</span>
                  <span>By {post.author?.name || "Admin"}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              <Link
                href={`/blog/${post.slug}`}
                target="_blank"
                title="View Live"
                className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
              </Link>
              <button
                onClick={() => openEditEditor(post)}
                title="Edit Post"
                className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDelete(post.id)}
                title="Delete Post"
                className="p-2 hover:bg-red-500/10 rounded-lg text-gray-400 hover:text-red-400 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))
        )}

        {initialPosts.length === 0 && (
          <div className="text-center py-12 text-gray-500 bg-zinc-900/50 rounded-2xl border border-white/5 border-dashed">
            No posts found. Create your first blog post!
          </div>
        )}
      </div>
    </div>
  );
}
