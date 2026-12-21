"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { FolderOpen, Plus, RotateCcw, Save, Trash2 } from "lucide-react";
import { saveFooterConfig } from "@/app/actions/footer";
import { MediaPickerModal } from "@/components/dashboard/media-picker-modal";
import {
  defaultFooterConfig,
  type FooterConfig,
  type FooterSocialLink,
} from "@/lib/footer-config";

export function FooterManager({ initialConfig }: { initialConfig: FooterConfig }) {
  const router = useRouter();
  const [form, setForm] = useState<FooterConfig>(initialConfig);
  const [isSaving, setIsSaving] = useState(false);
  const [isLogoPickerOpen, setIsLogoPickerOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const updateField = <K extends keyof FooterConfig>(key: K, value: FooterConfig[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const updateSocial = (index: number, patch: Partial<FooterSocialLink>) => {
    setForm((prev) => ({
      ...prev,
      socialLinks: prev.socialLinks.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }));
  };

  const addSocial = () => {
    setForm((prev) => ({
      ...prev,
      socialLinks: [...prev.socialLinks, { label: "", url: "https://" }],
    }));
  };

  const removeSocial = (index: number) => {
    setForm((prev) => ({
      ...prev,
      socialLinks: prev.socialLinks.filter((_, i) => i !== index),
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setStatusMessage(null);
    try {
      const res = await saveFooterConfig(form);
      if (res.success && res.config) {
        setForm(res.config);
        setStatusMessage({ type: "ok", text: "Footer berhasil disimpan dan langsung live di semua halaman." });
        router.refresh();
      }
    } catch (err) {
      setStatusMessage({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal menyimpan pengaturan footer.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">Footer Manager</h1>
          <p className="text-gray-400 text-sm">
            Atur logo, alamat, WhatsApp, newsletter, link Resources, social media, dan copyright untuk seluruh halaman publik.
          </p>
        </div>
        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setForm(defaultFooterConfig)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 text-sm font-medium text-gray-300 hover:bg-white/10 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Default
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand text-black font-semibold hover:bg-brand/90 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {isSaving ? "Menyimpan..." : "Simpan Footer"}
          </button>
        </div>
      </div>

      {statusMessage && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            statusMessage.type === "ok"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
              : "border-red-500/30 bg-red-500/10 text-red-300"
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      {/* Brand & Contact */}
      <section className="rounded-2xl border border-white/10 bg-zinc-900 p-6 space-y-5">
        <h2 className="text-lg font-bold text-white">Brand, Alamat & WhatsApp</h2>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-300">Logo Footer</label>
          <div className="flex flex-wrap items-center gap-4">
            <div className="h-14 px-4 rounded-xl border border-white/10 bg-black flex items-center justify-center">
              {form.logoUrl ? (
                <Image
                  src={form.logoUrl}
                  alt="Footer Logo"
                  width={150}
                  height={40}
                  className="h-8 w-auto object-contain"
                />
              ) : (
                <span className="text-xs text-gray-500">Belum ada logo</span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setIsLogoPickerOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-white/10 bg-zinc-800 hover:bg-zinc-700 text-sm text-white transition-colors cursor-pointer"
            >
              <FolderOpen className="w-4 h-4 text-brand" />
              Pilih dari Media Library
            </button>
            <input
              type="text"
              value={form.logoUrl}
              onChange={(e) => updateField("logoUrl", e.target.value)}
              placeholder="/assets/logos/ming-footer-logo.png"
              className="flex-1 min-w-[240px] rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-sm text-white font-mono outline-none focus:border-brand"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="block space-y-2">
            <span className="text-sm font-medium text-gray-300">Alamat Kantor — EN</span>
            <textarea
              rows={3}
              value={form.addressEn}
              onChange={(e) => updateField("addressEn", e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none focus:border-brand"
            />
          </label>
          <label className="block space-y-2">
            <span className="text-sm font-medium text-gray-300">Alamat Kantor — ID</span>
            <textarea
              rows={3}
              value={form.addressId}
              onChange={(e) => updateField("addressId", e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none focus:border-brand"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="block space-y-2">
            <span className="text-sm font-medium text-gray-300">Nomor WhatsApp Tampil</span>
            <input
              type="text"
              value={form.whatsappDisplay}
              onChange={(e) => updateField("whatsappDisplay", e.target.value)}
              placeholder="+62 859 2220 6600"
              className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-sm text-white outline-none focus:border-brand"
            />
          </label>
          <label className="block space-y-2">
            <span className="text-sm font-medium text-gray-300">Link WhatsApp (URL)</span>
            <input
              type="text"
              value={form.whatsappUrl}
              onChange={(e) => updateField("whatsappUrl", e.target.value)}
              placeholder="https://wa.me/6285922206600"
              className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-sm text-white font-mono outline-none focus:border-brand"
            />
          </label>
        </div>
      </section>

      {/* Newsletter */}
      <section className="rounded-2xl border border-white/10 bg-zinc-900 p-6 space-y-4">
        <h2 className="text-lg font-bold text-white">Teks Newsletter</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="block space-y-2">
            <span className="text-sm font-medium text-gray-300">Judul Newsletter — EN</span>
            <input
              type="text"
              value={form.newsletterTitleEn}
              onChange={(e) => updateField("newsletterTitleEn", e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-sm text-white outline-none focus:border-brand"
            />
          </label>
          <label className="block space-y-2">
            <span className="text-sm font-medium text-gray-300">Judul Newsletter — ID</span>
            <input
              type="text"
              value={form.newsletterTitleId}
              onChange={(e) => updateField("newsletterTitleId", e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-sm text-white outline-none focus:border-brand"
            />
          </label>
          <label className="block space-y-2">
            <span className="text-sm font-medium text-gray-300">Subjudul Newsletter — EN</span>
            <input
              type="text"
              value={form.newsletterSubtitleEn}
              onChange={(e) => updateField("newsletterSubtitleEn", e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-sm text-white outline-none focus:border-brand"
            />
          </label>
          <label className="block space-y-2">
            <span className="text-sm font-medium text-gray-300">Subjudul Newsletter — ID</span>
            <input
              type="text"
              value={form.newsletterSubtitleId}
              onChange={(e) => updateField("newsletterSubtitleId", e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-sm text-white outline-none focus:border-brand"
            />
          </label>
        </div>
      </section>

      {/* Resources & Copyright */}
      <section className="rounded-2xl border border-white/10 bg-zinc-900 p-6 space-y-4">
        <h2 className="text-lg font-bold text-white">Link Resources Tambahan & Copyright</h2>
        <p className="text-xs text-gray-400">
          Link utama (Our Client, About Us, Insight, Contact Us, FAQ) & kolom Our Solution otomatis aktif. Isi URL Career/Sitemap di bawah jika ingin menampilkannya di kolom Resources.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="block space-y-2">
            <span className="text-sm font-medium text-gray-300">URL Career (Opsional)</span>
            <input
              type="text"
              value={form.careerUrl}
              onChange={(e) => updateField("careerUrl", e.target.value)}
              placeholder="/about#career"
              className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-sm text-white font-mono outline-none focus:border-brand"
            />
          </label>
          <label className="block space-y-2">
            <span className="text-sm font-medium text-gray-300">URL Sitemap (Opsional)</span>
            <input
              type="text"
              value={form.sitemapUrl}
              onChange={(e) => updateField("sitemapUrl", e.target.value)}
              placeholder="/sitemap.xml"
              className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-sm text-white font-mono outline-none focus:border-brand"
            />
          </label>
        </div>
        <label className="block space-y-2">
          <span className="text-sm font-medium text-gray-300">Teks Copyright</span>
          <input
            type="text"
            value={form.copyrightText}
            onChange={(e) => updateField("copyrightText", e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-sm text-white outline-none focus:border-brand"
          />
        </label>
      </section>

      {/* Social Links */}
      <section className="rounded-2xl border border-white/10 bg-zinc-900 p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-white">Kolom Social Media</h2>
            <p className="text-xs text-gray-400">Kelola daftar link social media yang tampil di kolom paling kanan footer.</p>
          </div>
          <button
            type="button"
            onClick={addSocial}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-sm font-medium text-white transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 text-brand" />
            Tambah Social
          </button>
        </div>

        <div className="space-y-3">
          {form.socialLinks.map((soc, idx) => (
            <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
              <input
                type="text"
                value={soc.label}
                onChange={(e) => updateSocial(idx, { label: e.target.value })}
                placeholder="Label (mis. INSTAGRAM)"
                className="sm:col-span-4 rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-sm text-white outline-none focus:border-brand"
              />
              <input
                type="text"
                value={soc.url}
                onChange={(e) => updateSocial(idx, { url: e.target.value })}
                placeholder="https://instagram.com/..."
                className="sm:col-span-7 rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-sm text-white font-mono outline-none focus:border-brand"
              />
              <button
                type="button"
                onClick={() => removeSocial(idx)}
                title="Hapus"
                className="sm:col-span-1 inline-flex items-center justify-center p-2.5 rounded-xl border border-white/10 bg-black/40 text-gray-400 hover:text-red-400 hover:border-red-500/30 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      <MediaPickerModal
        isOpen={isLogoPickerOpen}
        onClose={() => setIsLogoPickerOpen(false)}
        onSelect={(url) => updateField("logoUrl", url)}
        title="Pilih Logo Footer"
      />
    </form>
  );
}
