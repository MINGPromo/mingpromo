"use client";

import { useState } from "react";
import { Plus, Save, Trash2, Type, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import {
  createTypographyPreset,
  deleteTypographyPreset,
  updateTypographyPreset,
} from "@/app/actions/typography";
import {
  FONT_FAMILY_CSS_MAP,
  FONT_FAMILY_OPTIONS,
  type TypographyPresetItem,
} from "@/lib/typography-defaults";

const WEIGHT_OPTIONS = [
  { value: 400, label: "400 — Regular" },
  { value: 500, label: "500 — Medium" },
  { value: 600, label: "600 — SemiBold" },
  { value: 700, label: "700 — Bold" },
  { value: 800, label: "800 — ExtraBold" },
];

export function TypographyManager({
  initialPresets,
}: {
  initialPresets: TypographyPresetItem[];
}) {
  const [presets, setPresets] = useState<TypographyPresetItem[]>(initialPresets);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; message: string } | null>(null);
  const [showNewForm, setShowNewForm] = useState(false);
  const [newPreset, setNewPreset] = useState({
    code: "",
    name: "",
    sizePx: 24,
    mobileSizePx: 18,
    fontFamily: "poppins",
    fontWeight: 700,
    lineHeight: "1.3",
    order: initialPresets.length,
  });

  const handleFieldChange = (
    id: string,
    field: keyof TypographyPresetItem,
    value: string | number | null
  ) => {
    setPresets((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleSave = async (preset: TypographyPresetItem) => {
    setSavingId(preset.id);
    setFeedback(null);
    const res = await updateTypographyPreset(preset.id, {
      code: preset.code,
      name: preset.name,
      sizePx: preset.sizePx,
      mobileSizePx: preset.mobileSizePx,
      fontFamily: preset.fontFamily,
      fontWeight: preset.fontWeight,
      lineHeight: preset.lineHeight,
      order: preset.order,
    });
    setSavingId(null);
    if (res.success && res.data) {
      setPresets((prev) =>
        prev
          .map((item) => (item.id === preset.id ? res.data! : item))
          .sort((a, b) => a.order - b.order || b.sizePx - a.sizePx)
      );
      setFeedback({ type: "ok", message: `Preset "${preset.name}" berhasil disimpan dan langsung diterapkan ke seluruh halaman.` });
    } else {
      setFeedback({ type: "err", message: res.error || "Gagal menyimpan preset." });
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setFeedback(null);
    const res = await createTypographyPreset(newPreset);
    setCreating(false);
    if (res.success && res.data) {
      setPresets((prev) =>
        [...prev, res.data!].sort((a, b) => a.order - b.order || b.sizePx - a.sizePx)
      );
      setNewPreset({
        code: "",
        name: "",
        sizePx: 24,
        mobileSizePx: 18,
        fontFamily: "sans",
        fontWeight: 700,
        lineHeight: "1.3",
        order: presets.length + 1,
      });
      setShowNewForm(false);
      setFeedback({ type: "ok", message: `Preset baru "${res.data.name}" berhasil ditambahkan.` });
    } else {
      setFeedback({ type: "err", message: res.error || "Gagal menambahkan preset." });
    }
  };

  const handleDelete = async (preset: TypographyPresetItem) => {
    if (!confirm(`Hapus preset "${preset.name}"? Teks yang memakainya akan kembali ke ukuran default tema.`)) {
      return;
    }
    setSavingId(preset.id);
    const res = await deleteTypographyPreset(preset.id);
    setSavingId(null);
    if (res.success) {
      setPresets((prev) => prev.filter((item) => item.id !== preset.id));
      setFeedback({ type: "ok", message: `Preset "${preset.name}" dihapus.` });
    } else {
      setFeedback({ type: "err", message: res.error || "Gagal menghapus preset." });
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-zinc-900/70 p-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand mb-1">
            <Type className="w-3.5 h-3.5" /> Master Data Font (Relasional)
          </div>
          <h1 className="text-2xl font-bold text-white">Typography Presets</h1>
          <p className="text-sm text-gray-400 mt-1">
            Atur skala ukuran font dari terbesar ke terkecil. Perubahan di sini otomatis memperbarui semua teks CMS yang terhubung.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowNewForm((prev) => !prev)}
          className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-bold text-black hover:bg-brand/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Tambah Preset Font
        </button>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === "ok"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
              : "border-red-500/30 bg-red-500/10 text-red-300"
          }`}
        >
          {feedback.type === "ok" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {showNewForm && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-brand/30 bg-zinc-900/80 p-5 space-y-4"
        >
          <h2 className="text-sm font-bold uppercase tracking-wider text-brand">
            Preset Font Baru
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Code (unik)</label>
              <input
                type="text"
                required
                placeholder="4xl"
                value={newPreset.code}
                onChange={(e) => setNewPreset({ ...newPreset, code: e.target.value })}
                className="w-full rounded-lg border border-white/10 bg-black/50 px-3 py-2 text-sm text-white"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs text-gray-400 mb-1">Nama Preset</label>
              <input
                type="text"
                required
                placeholder="4XL — Super Display"
                value={newPreset.name}
                onChange={(e) => setNewPreset({ ...newPreset, name: e.target.value })}
                className="w-full rounded-lg border border-white/10 bg-black/50 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Urutan</label>
              <input
                type="number"
                value={newPreset.order}
                onChange={(e) =>
                  setNewPreset({ ...newPreset, order: Number(e.target.value) || 0 })
                }
                className="w-full rounded-lg border border-white/10 bg-black/50 px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Desktop (px)</label>
              <input
                type="number"
                required
                value={newPreset.sizePx}
                onChange={(e) =>
                  setNewPreset({ ...newPreset, sizePx: Number(e.target.value) || 16 })
                }
                className="w-full rounded-lg border border-white/10 bg-black/50 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Mobile (px)</label>
              <input
                type="number"
                value={newPreset.mobileSizePx ?? ""}
                onChange={(e) =>
                  setNewPreset({ ...newPreset, mobileSizePx: Number(e.target.value) || 14 })
                }
                className="w-full rounded-lg border border-white/10 bg-black/50 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Style / Font Family</label>
              <select
                value={newPreset.fontFamily}
                onChange={(e) => setNewPreset({ ...newPreset, fontFamily: e.target.value })}
                className="w-full rounded-lg border border-white/10 bg-black/50 px-3 py-2 text-sm text-white"
              >
                {FONT_FAMILY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Weight</label>
              <select
                value={newPreset.fontWeight}
                onChange={(e) =>
                  setNewPreset({ ...newPreset, fontWeight: Number(e.target.value) })
                }
                className="w-full rounded-lg border border-white/10 bg-black/50 px-3 py-2 text-sm text-white"
              >
                {WEIGHT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Line Height</label>
              <input
                type="text"
                value={newPreset.lineHeight}
                onChange={(e) => setNewPreset({ ...newPreset, lineHeight: e.target.value })}
                className="w-full rounded-lg border border-white/10 bg-black/50 px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="rounded-lg border border-white/10 px-4 py-2 text-xs text-gray-300 hover:bg-white/5"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={creating}
              className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-xs font-bold text-black hover:bg-brand/90 disabled:opacity-60"
            >
              {creating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
              Simpan Preset Baru
            </button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {presets.map((preset) => (
          <div
            key={preset.id}
            className="rounded-2xl border border-white/10 bg-zinc-900/60 p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="rounded-lg bg-brand/15 px-2.5 py-1 text-xs font-mono font-bold uppercase text-brand border border-brand/30">
                  {preset.code}
                </span>
                <span className="text-base font-bold text-white">{preset.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSave(preset)}
                  disabled={savingId === preset.id}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#00b2be] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#00b2be]/90 disabled:opacity-60"
                >
                  {savingId === preset.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Save className="w-3.5 h-3.5" />
                  )}
                  Simpan
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(preset)}
                  disabled={savingId === preset.id}
                  className="rounded-lg border border-red-500/30 bg-red-500/10 p-1.5 text-red-400 hover:bg-red-500/20"
                  title="Hapus Preset"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
              <div className="md:col-span-2">
                <label className="block text-[11px] uppercase tracking-wider text-gray-400 mb-1">
                  Nama Preset
                </label>
                <input
                  type="text"
                  value={preset.name}
                  onChange={(e) => handleFieldChange(preset.id, "name", e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-black/50 px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-gray-400 mb-1">
                  Desktop (px)
                </label>
                <input
                  type="number"
                  value={preset.sizePx}
                  onChange={(e) =>
                    handleFieldChange(preset.id, "sizePx", Number(e.target.value) || 12)
                  }
                  className="w-full rounded-lg border border-white/10 bg-black/50 px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-gray-400 mb-1">
                  Mobile (px)
                </label>
                <input
                  type="number"
                  value={preset.mobileSizePx ?? ""}
                  onChange={(e) =>
                    handleFieldChange(
                      preset.id,
                      "mobileSizePx",
                      e.target.value ? Number(e.target.value) : null
                    )
                  }
                  placeholder="Auto"
                  className="w-full rounded-lg border border-white/10 bg-black/50 px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-gray-400 mb-1">
                  Style / Font Family
                </label>
                <select
                  value={preset.fontFamily}
                  onChange={(e) => handleFieldChange(preset.id, "fontFamily", e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-black/50 px-3 py-2 text-xs text-white"
                >
                  {FONT_FAMILY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-gray-400 mb-1">
                    Weight
                  </label>
                  <select
                    value={preset.fontWeight}
                    onChange={(e) =>
                      handleFieldChange(preset.id, "fontWeight", Number(e.target.value))
                    }
                    className="w-full rounded-lg border border-white/10 bg-black/50 px-2 py-2 text-xs text-white"
                  >
                    {WEIGHT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.value}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-gray-400 mb-1">
                    Line H
                  </label>
                  <input
                    type="text"
                    value={preset.lineHeight}
                    onChange={(e) => handleFieldChange(preset.id, "lineHeight", e.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-black/50 px-2 py-2 text-xs text-white"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-black/40 px-4 py-3">
              <span className="block text-[10px] uppercase tracking-widest text-gray-500 mb-1">
                Live Preview ({preset.sizePx}px desktop{preset.mobileSizePx ? ` / ${preset.mobileSizePx}px mobile` : ""})
              </span>
              <p
                className="text-white truncate"
                style={{
                  fontSize: `${Math.min(preset.sizePx, 48)}px`,
                  fontFamily: FONT_FAMILY_CSS_MAP[preset.fontFamily] || FONT_FAMILY_CSS_MAP.sans,
                  fontWeight: preset.fontWeight,
                  lineHeight: preset.lineHeight,
                }}
              >
                MING Media Promotion — Inside Out Of Home
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
