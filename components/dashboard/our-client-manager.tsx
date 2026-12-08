"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Save, FolderOpen, ExternalLink, Users, MessageSquareQuote, Briefcase, Mail } from "lucide-react";
import { updateOurClientPageConfig } from "@/app/actions/our-client";
import type { OurClientPageConfigInput } from "@/lib/our-client-defaults";
import { MediaPickerModal } from "@/components/dashboard/media-picker-modal";

export function OurClientManager({ initialConfig }: { initialConfig: OurClientPageConfigInput }) {
  const [config, setConfig] = useState<OurClientPageConfigInput>(initialConfig);
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [mediaOpen, setMediaOpen] = useState(false);

  const handleSave = () => {
    setStatus(null);
    startTransition(async () => {
      try {
        await updateOurClientPageConfig(config);
        setStatus({ type: "success", text: "Konfigurasi halaman Our Client berhasil disimpan." });
      } catch (err) {
        setStatus({
          type: "error",
          text: err instanceof Error ? err.message : "Gagal menyimpan konfigurasi.",
        });
      }
    });
  };

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">Halaman Publik</p>
          <h1 className="text-2xl font-bold text-white mt-1">Our Client Page</h1>
          <p className="text-sm text-gray-400">
            Atur Hero & Logo Wall pada halaman /our-client. Logo, Testimonial, Case Study, dan Form diambil dari Master Data relasional.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/our-client"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-gray-200 hover:bg-white/10"
          >
            <ExternalLink className="h-4 w-4" />
            Lihat /our-client
          </Link>
          <button
            type="button"
            disabled={isPending}
            onClick={handleSave}
            className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-black hover:bg-white transition-colors disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {isPending ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </div>
      </div>

      {status && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            status.type === "success"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
              : "border-red-500/30 bg-red-500/10 text-red-300"
          }`}
        >
          {status.text}
        </div>
      )}

      {/* Shortcut ke Master Data Relasional */}
      <div className="rounded-2xl border border-white/10 bg-zinc-900/70 p-5">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-gray-400 mb-3">
          Master Data Terhubung
        </p>
        <div className="flex flex-wrap gap-2.5">
          <Link href="/dashboard/clients" className="inline-flex items-center gap-2 rounded-xl border border-brand/30 bg-brand/10 px-3.5 py-2 text-xs font-semibold text-brand hover:bg-brand hover:text-black transition-colors">
            <Users className="h-4 w-4" /> Kelola Client Logos
          </Link>
          <Link href="/dashboard/testimonials" className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-semibold text-gray-200 hover:bg-white/10">
            <MessageSquareQuote className="h-4 w-4 text-brand" /> Kelola Testimonials
          </Link>
          <Link href="/dashboard/case-studies" className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-semibold text-gray-200 hover:bg-white/10">
            <Briefcase className="h-4 w-4 text-brand" /> Kelola Case Studies
          </Link>
          <Link href="/dashboard/contact" className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-semibold text-gray-200 hover:bg-white/10">
            <Mail className="h-4 w-4 text-brand" /> Kelola Let&apos;s Connect &amp; Form
          </Link>
        </div>
      </div>

      {/* Hero Section */}
      <div className="rounded-2xl border border-white/10 bg-zinc-900/70 p-6 space-y-4">
        <h2 className="text-base font-bold text-white">1. Hero Banner (Yellow Ribbon)</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-gray-300">Hero Title (EN)</span>
            <input
              type="text"
              value={config.heroTitleEn}
              onChange={(e) => setConfig({ ...config, heroTitleEn: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-gray-300">Hero Title (ID)</span>
            <input
              type="text"
              value={config.heroTitleId}
              onChange={(e) => setConfig({ ...config, heroTitleId: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-gray-300">Hero Description (EN)</span>
            <textarea
              rows={3}
              value={config.heroDescriptionEn}
              onChange={(e) => setConfig({ ...config, heroDescriptionEn: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-gray-300">Hero Description (ID)</span>
            <textarea
              rows={3}
              value={config.heroDescriptionId}
              onChange={(e) => setConfig({ ...config, heroDescriptionId: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white"
            />
          </label>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-semibold text-gray-300 block">Hero Background Image URL</span>
          <div className="flex gap-2">
            <input
              type="text"
              value={config.heroImage}
              onChange={(e) => setConfig({ ...config, heroImage: e.target.value })}
              className="flex-1 rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white font-mono"
            />
            <button
              type="button"
              onClick={() => setMediaOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-zinc-800 px-3.5 py-2.5 text-xs font-semibold text-gray-200 hover:bg-zinc-700"
            >
              <FolderOpen className="h-4 w-4 text-brand" /> Media Library
            </button>
          </div>
        </div>
      </div>

      {/* Clients Section */}
      <div className="rounded-2xl border border-white/10 bg-zinc-900/70 p-6 space-y-4">
        <h2 className="text-base font-bold text-white">2. Client Logo Wall Header</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-gray-300">Badge Pill (EN)</span>
            <input
              type="text"
              value={config.clientsPillEn}
              onChange={(e) => setConfig({ ...config, clientsPillEn: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-gray-300">Badge Pill (ID)</span>
            <input
              type="text"
              value={config.clientsPillId}
              onChange={(e) => setConfig({ ...config, clientsPillId: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-gray-300">Section Description (EN)</span>
            <textarea
              rows={2}
              value={config.clientsDescEn}
              onChange={(e) => setConfig({ ...config, clientsDescEn: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-gray-300">Section Description (ID)</span>
            <textarea
              rows={2}
              value={config.clientsDescId}
              onChange={(e) => setConfig({ ...config, clientsDescId: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white"
            />
          </label>
        </div>
      </div>

      {/* SEO */}
      <div className="rounded-2xl border border-white/10 bg-zinc-900/70 p-6 space-y-4">
        <h2 className="text-base font-bold text-white">3. SEO Metadata</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-gray-300">SEO Title (EN)</span>
            <input
              type="text"
              value={config.seoTitleEn}
              onChange={(e) => setConfig({ ...config, seoTitleEn: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-gray-300">SEO Title (ID)</span>
            <input
              type="text"
              value={config.seoTitleId}
              onChange={(e) => setConfig({ ...config, seoTitleId: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-gray-300">SEO Description (EN)</span>
            <textarea
              rows={2}
              value={config.seoDescriptionEn}
              onChange={(e) => setConfig({ ...config, seoDescriptionEn: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-gray-300">SEO Description (ID)</span>
            <textarea
              rows={2}
              value={config.seoDescriptionId}
              onChange={(e) => setConfig({ ...config, seoDescriptionId: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white"
            />
          </label>
        </div>
      </div>

      <MediaPickerModal
        isOpen={mediaOpen}
        onClose={() => setMediaOpen(false)}
        onSelect={(url) => setConfig((prev) => ({ ...prev, heroImage: url }))}
        title="Pilih Hero Image Our Client"
      />
    </div>
  );
}
