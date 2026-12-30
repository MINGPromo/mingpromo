"use client";

import { useRef, useState } from "react";
import {
  AlertCircle,
  Box,
  CheckCircle2,
  Film,
  FolderOpen,
  ImagePlus,
  Loader2,
  MonitorPlay,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  createMockupPreset,
  deleteMockupPreset,
  updateMockupPreset,
} from "@/app/actions/mockups";
import { uploadImage } from "@/app/actions/upload";
import { useImageEditor } from "@/components/dashboard/image-editor-provider";
import { MediaPickerModal } from "@/components/dashboard/media-picker-modal";
import {
  buildCurvedScreenSvgPath,
  DEFAULT_2D_CORNERS,
  isMockupVideoUrl,
  parseMockupScreens,
  type MockupCornerPoint,
  type MockupPresetItem,
} from "@/lib/mockup-defaults";
import { Billboard2dMockupPreview } from "@/components/public/mockups/Billboard2dMockupPreview";
import { Truck3dMockupPreview } from "@/components/public/mockups/Truck3dMockupPreview";
import { Showcase3dMockupPreview } from "@/components/public/mockups/Showcase3dMockupPreview";
import { Adsman3dMockupPreview } from "@/components/public/mockups/Adsman3dMockupPreview";

const tId = (en: string, id: string) => id || en;

const CORNER_LABELS = ["TL (Kiri Atas)", "TR (Kanan Atas)", "BR (Kanan Bawah)", "BL (Kiri Bawah)"];

function parseTruckConfig(configJson?: string | null): { defaultCabColor: string; defaultSpeed: number } {
  if (!configJson) return { defaultCabColor: "#111827", defaultSpeed: 35 };
  try {
    const parsed = JSON.parse(configJson);
    return {
      defaultCabColor: typeof parsed?.defaultCabColor === "string" ? parsed.defaultCabColor : "#111827",
      defaultSpeed: typeof parsed?.defaultSpeed === "number" ? parsed.defaultSpeed : 35,
    };
  } catch {
    return { defaultCabColor: "#111827", defaultSpeed: 35 };
  }
}

export function MockupPresetManager({
  initialPresets,
}: {
  initialPresets: MockupPresetItem[];
}) {
  const { editImage } = useImageEditor();
  const [presets, setPresets] = useState<MockupPresetItem[]>(initialPresets);
  const [selectedId, setSelectedId] = useState<string>(initialPresets[0]?.id ?? "");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; message: string } | null>(null);
  const [draggingCorner, setDraggingCorner] = useState<number | null>(null);
  const [activeSpaceIndex, setActiveSpaceIndex] = useState(0);
  const [calibratorZoom, setCalibratorZoom] = useState(1);
  const [calibratorVideoPaused, setCalibratorVideoPaused] = useState(false);
  const calibratorRef = useRef<HTMLDivElement | null>(null);
  const calibratorVideoRef = useRef<HTMLVideoElement | null>(null);

  const active = presets.find((p) => p.id === selectedId) ?? presets[0] ?? null;
  const isBgVideo = isMockupVideoUrl(active?.backgroundImageUrl);

  const toggleCalibratorVideo = () => {
    const video = calibratorVideoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
      setCalibratorVideoPaused(false);
    } else {
      video.pause();
      setCalibratorVideoPaused(true);
    }
  };

  const updateActive = (patch: Partial<MockupPresetItem>) => {
    if (!active) return;
    setPresets((prev) =>
      prev.map((item) => (item.id === active.id ? { ...item, ...patch } : item))
    );
  };

  const screens = parseMockupScreens(active?.cornersJson);
  const safeSpaceIndex = Math.min(activeSpaceIndex, screens.length - 1);
  const corners = screens[safeSpaceIndex] ?? DEFAULT_2D_CORNERS;
  const truckConfig = parseTruckConfig(active?.configJson);

  const serializeScreens = (nextScreens: MockupCornerPoint[][]) =>
    nextScreens.length === 1
      ? JSON.stringify(nextScreens[0])
      : JSON.stringify(nextScreens);

  const handleCornerPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (draggingCorner === null || !calibratorRef.current || !active) return;
    const rect = calibratorRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    const nextCorners: MockupCornerPoint[] = corners.map((pt, idx) =>
      idx === draggingCorner
        ? { x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) }
        : pt
    );
    const nextScreens = screens.map((sc, sIdx) =>
      sIdx === safeSpaceIndex ? nextCorners : sc
    );
    updateActive({ cornersJson: serializeScreens(nextScreens) });
  };

  const handleAddSpace = () => {
    const offset = (screens.length % 4) * 6;
    const newSpace: MockupCornerPoint[] = [
      { x: Math.min(72, 54 + offset), y: Math.min(40, 18 + offset) },
      { x: Math.min(92, 78 + offset), y: Math.min(40, 20 + offset) },
      { x: Math.min(92, 78 + offset), y: Math.min(82, 58 + offset) },
      { x: Math.min(72, 54 + offset), y: Math.min(82, 56 + offset) },
    ];
    const nextScreens = [...screens, newSpace];
    updateActive({ cornersJson: serializeScreens(nextScreens) });
    setActiveSpaceIndex(nextScreens.length - 1);
  };

  const handleRemoveSpace = (idxToRemove: number) => {
    if (screens.length <= 1) return;
    const nextScreens = screens.filter((_, idx) => idx !== idxToRemove);
    updateActive({ cornersJson: serializeScreens(nextScreens) });
    setActiveSpaceIndex((prev) => Math.max(0, Math.min(prev, nextScreens.length - 1)));
  };

  const handleResetSpace = () => {
    const nextScreens = screens.map((sc, sIdx) =>
      sIdx === safeSpaceIndex ? DEFAULT_2D_CORNERS : sc
    );
    updateActive({ cornersJson: serializeScreens(nextScreens) });
  };

  const handleAddCurvePair = () => {
    if (corners.length >= 12) return;
    const half = corners.length / 2;
    const topPts = corners.slice(0, half);
    const botPts = corners.slice(half).reverse();

    let bestIdx = 0;
    let maxSpan = -1;
    for (let i = 0; i < half - 1; i++) {
      const span = Math.hypot(topPts[i + 1].x - topPts[i].x, topPts[i + 1].y - topPts[i].y);
      if (span > maxSpan) {
        maxSpan = span;
        bestIdx = i;
      }
    }

    const midTop: MockupCornerPoint = {
      x: Number(((topPts[bestIdx].x + topPts[bestIdx + 1].x) / 2).toFixed(2)),
      y: Number(((topPts[bestIdx].y + topPts[bestIdx + 1].y) / 2).toFixed(2)),
    };
    const midBot: MockupCornerPoint = {
      x: Number(((botPts[bestIdx].x + botPts[bestIdx + 1].x) / 2).toFixed(2)),
      y: Number(((botPts[bestIdx].y + botPts[bestIdx + 1].y) / 2).toFixed(2)),
    };

    const nextTop = [...topPts.slice(0, bestIdx + 1), midTop, ...topPts.slice(bestIdx + 1)];
    const nextBot = [...botPts.slice(0, bestIdx + 1), midBot, ...botPts.slice(bestIdx + 1)];
    const nextCorners = [...nextTop, ...nextBot.reverse()];
    const nextScreens = screens.map((sc, sIdx) => (sIdx === safeSpaceIndex ? nextCorners : sc));
    updateActive({ cornersJson: serializeScreens(nextScreens) });
  };

  const handleRemoveCurvePair = () => {
    const half = corners.length / 2;
    if (half <= 2) return;
    const removeIdx = Math.floor(half / 2);
    const topPts = corners.slice(0, half).filter((_, idx) => idx !== removeIdx);
    const botPts = corners.slice(half).reverse().filter((_, idx) => idx !== removeIdx);
    const nextCorners = [...topPts, ...botPts.reverse()];
    const nextScreens = screens.map((sc, sIdx) => (sIdx === safeSpaceIndex ? nextCorners : sc));
    updateActive({ cornersJson: serializeScreens(nextScreens) });
  };

  const handleSave = async () => {
    if (!active) return;
    setSaving(true);
    setFeedback(null);
    const res = await updateMockupPreset(active.id, {
      name: active.name,
      slug: active.slug,
      engineType: active.engineType,
      backgroundImageUrl: active.backgroundImageUrl,
      cornersJson: active.cornersJson,
      ledScanlines: active.ledScanlines,
      configJson: active.configJson,
      isActive: active.isActive,
      order: active.order,
    });
    setSaving(false);
    if (res.success && res.data) {
      setPresets((prev) => prev.map((p) => (p.id === active.id ? res.data! : p)));
      setFeedback({ type: "ok", message: `Template "${res.data.name}" berhasil disimpan.` });
    } else {
      setFeedback({ type: "err", message: res.error || "Gagal menyimpan template." });
    }
  };

  const handleCreate = async () => {
    setSaving(true);
    setFeedback(null);
    const nextOrder = presets.length;
    const res = await createMockupPreset({
      name: `Mockup Template ${nextOrder + 1}`,
      slug: `mockup-template-${Date.now()}`,
      engineType: "2d_perspective",
      backgroundImageUrl: "/assets/mockups/billboard.jpg",
      cornersJson: JSON.stringify(DEFAULT_2D_CORNERS),
      ledScanlines: true,
      isActive: true,
      order: nextOrder,
    });
    setSaving(false);
    if (res.success && res.data) {
      setPresets((prev) => [...prev, res.data!]);
      setSelectedId(res.data.id);
      setFeedback({ type: "ok", message: `Template baru "${res.data.name}" dibuat.` });
    } else {
      setFeedback({ type: "err", message: res.error || "Gagal membuat template." });
    }
  };

  const handleDelete = async () => {
    if (!active) return;
    if (!confirm(`Hapus template "${active.name}"? Produk yang memakainya akan kembali ke media statis.`)) {
      return;
    }
    setSaving(true);
    const res = await deleteMockupPreset(active.id);
    setSaving(false);
    if (res.success) {
      const remaining = presets.filter((p) => p.id !== active.id);
      setPresets(remaining);
      setSelectedId(remaining[0]?.id ?? "");
      setFeedback({ type: "ok", message: "Template dihapus." });
    } else {
      setFeedback({ type: "err", message: res.error || "Gagal menghapus template." });
    }
  };

  const handleUploadBg = async (file: File) => {
    setFeedback(null);
    const isVideoFile =
      file.type.startsWith("video/") || /\.(mp4|webm|mov)$/i.test(file.name);

    if (isVideoFile) {
      if (file.size > 40 * 1024 * 1024) {
        setFeedback({ type: "err", message: "Ukuran video melebihi batas maksimal 40MB." });
        return;
      }
      setUploading(true);
      try {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("/api/upload-video", {
          method: "POST",
          body: formData,
        });
        const payload = await res.json();
        if (!res.ok || !payload.url) {
          throw new Error(payload.error || "Gagal mengunggah video.");
        }
        updateActive({ backgroundImageUrl: payload.url });
        setCalibratorVideoPaused(false);
        setFeedback({
          type: "ok",
          message: "Video background berhasil diunggah. Jangan lupa klik Simpan Template.",
        });
      } catch (error) {
        setFeedback({
          type: "err",
          message: error instanceof Error ? error.message : "Gagal upload video.",
        });
      } finally {
        setUploading(false);
      }
      return;
    }

    const edited = await editImage(file);
    if (!edited) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", edited.file);
      if (edited.customName) {
        formData.append("customName", edited.customName);
      }
      const url = await uploadImage(formData);
      if (url) {
        updateActive({ backgroundImageUrl: url });
      }
    } catch (error) {
      setFeedback({
        type: "err",
        message: error instanceof Error ? error.message : "Gagal upload gambar.",
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-zinc-900/70 p-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand mb-1">
            <MonitorPlay className="w-3.5 h-3.5" /> Master Data Live Mockup
          </div>
          <h1 className="text-2xl font-bold text-white">Mockup Templates</h1>
          <p className="text-sm text-gray-400 mt-1">
            Kelola template preview interaktif (2D Perspective &amp; 3D Mobile LED) untuk dipilih pada Product Section 4.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCreate}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-bold text-black hover:bg-brand/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Tambah Template Mockup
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Template List */}
        <div className="lg:col-span-4 space-y-2.5">
          {presets.map((preset) => {
            const isSelected = active?.id === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setSelectedId(preset.id)}
                className={`w-full text-left rounded-xl border p-4 transition-all ${
                  isSelected
                    ? "border-[#00b2be] bg-[#00b2be]/10"
                    : "border-white/10 bg-zinc-900/60 hover:border-white/25"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm text-white truncate">{preset.name}</span>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                      preset.engineType === "3d_truck" || preset.engineType === "3d_showcase" || preset.engineType === "3d_adsman"
                        ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                        : "bg-brand/20 text-brand border border-brand/30"
                    }`}
                  >
                    {preset.engineType === "3d_truck" || preset.engineType === "3d_showcase" || preset.engineType === "3d_adsman" ? "3D" : "2D"}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between text-xs text-gray-400">
                  <span className="font-mono truncate">{preset.slug}</span>
                  <span className={preset.isActive ? "text-emerald-400" : "text-gray-500"}>
                    {preset.isActive ? "Aktif" : "Nonaktif"}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right: Active Editor */}
        {active && (
          <div className="lg:col-span-8 rounded-2xl border border-white/10 bg-zinc-900/60 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div className="flex items-center gap-2">
                {active.engineType === "3d_truck" || active.engineType === "3d_showcase" || active.engineType === "3d_adsman" ? (
                  <Box className="w-5 h-5 text-purple-400" />
                ) : (
                  <MonitorPlay className="w-5 h-5 text-brand" />
                )}
                <h2 className="text-lg font-bold text-white">{active.name}</h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#00b2be] px-4 py-2 text-xs font-bold text-white hover:bg-[#00b2be]/90 disabled:opacity-60"
                >
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  Simpan Template
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={saving}
                  className="rounded-xl border border-red-500/30 bg-red-500/10 p-2 text-red-400 hover:bg-red-500/20"
                  title="Hapus Template"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Nama Template</label>
                <input
                  type="text"
                  value={active.name}
                  onChange={(e) => updateActive({ name: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Slug</label>
                <input
                  type="text"
                  value={active.slug}
                  onChange={(e) => updateActive({ slug: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Engine Type</label>
                <select
                  value={active.engineType}
                  onChange={(e) => {
                    const nextType = e.target.value;
                    updateActive({
                      engineType: nextType,
                      ...(nextType === "3d_showcase" && !active.configJson
                        ? { configJson: JSON.stringify({ defaultCabColor: "#f8fafc", defaultSpeed: 20 }) }
                        : nextType === "3d_adsman" && !active.configJson
                          ? { configJson: JSON.stringify({ defaultClass: "street", defaultCabColor: "#00b2be", defaultSpeed: 18 }) }
                          : {}),
                    });
                  }}
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
                >
                  <option value="2d_perspective">2D Perspective Billboard / LED</option>
                  <option value="3d_truck">3D Procedural Mobile LED Truck (Three.js)</option>
                  <option value="3d_showcase">3D Procedural Mobile Showcase Truck (Three.js)</option>
                  <option value="3d_adsman">3D Procedural Adsman RPG Character (Three.js)</option>
                </select>
              </div>
              <div className="flex items-end gap-4">
                <label className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/30 px-4 py-2.5 text-sm text-white cursor-pointer">
                  <input
                    type="checkbox"
                    checked={active.isActive}
                    onChange={(e) => updateActive({ isActive: e.target.checked })}
                    className="accent-brand"
                  />
                  Aktif
                </label>
                {active.engineType !== "3d_showcase" && (
                  <label className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/30 px-4 py-2.5 text-sm text-white cursor-pointer">
                    <input
                      type="checkbox"
                      checked={active.ledScanlines}
                      onChange={(e) => updateActive({ ledScanlines: e.target.checked })}
                      className="accent-brand"
                    />
                    LED Scanlines
                  </label>
                )}
              </div>
            </div>

            {active.engineType === "2d_perspective" ? (
              <div className="space-y-4 border-t border-white/10 pt-4">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="block text-xs text-gray-400">
                      Background Foto / Video Media (JPG, PNG, WebP, MP4, WebM)
                    </label>
                    {isBgVideo && (
                      <span className="inline-flex items-center gap-1 rounded-md border border-purple-500/30 bg-purple-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-purple-300">
                        <Film className="w-3 h-3" /> Live Video Mode
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={active.backgroundImageUrl ?? ""}
                      onChange={(e) => updateActive({ backgroundImageUrl: e.target.value })}
                      placeholder="/assets/mockups/billboard.jpg atau /uploads/lokasi-fixed.mp4"
                      className="flex-1 min-w-[220px] rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white font-mono"
                    />
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white hover:bg-white/10">
                      <ImagePlus className="w-3.5 h-3.5" />
                      {uploading ? "Mengunggah..." : "Upload Foto / Video"}
                      <input
                        type="file"
                        accept="image/*,video/mp4,video/webm"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          e.target.value = "";
                          if (f) handleUploadBg(f);
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setMediaOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#00b2be]/40 bg-[#00b2be]/15 px-3 py-2 text-xs font-semibold text-[#00b2be] hover:bg-[#00b2be] hover:text-white"
                    >
                      <FolderOpen className="w-3.5 h-3.5" />
                      Media Library
                    </button>
                  </div>
                  <p className="mt-1.5 text-[11px] text-gray-500">
                    Tips video background: gunakan kamera statis/tripod (5–10 detik loop), format MP4 (H.264) tanpa audio, resolusi 720p–1080p, ukuran ideal 2–6 MB (maks. 40 MB).
                  </p>
                </div>

                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-brand">
                      Interactive 4-Corner Calibrator (Geser 4 Titik Sudut Layar)
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      {isBgVideo && (
                        <button
                          type="button"
                          onClick={toggleCalibratorVideo}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-purple-400/40 bg-purple-500/20 px-2.5 py-1 text-xs font-semibold text-purple-200 hover:bg-purple-500/30"
                        >
                          {calibratorVideoPaused ? (
                            <>
                              <Play className="w-3 h-3" /> Play Video
                            </>
                          ) : (
                            <>
                              <Pause className="w-3 h-3" /> Pause Video
                            </>
                          )}
                        </button>
                      )}
                      <div className="inline-flex items-center rounded-lg border border-white/10 bg-black/40 p-0.5">
                        <button
                          type="button"
                          onClick={() => setCalibratorZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
                          disabled={calibratorZoom <= 1}
                          title="Zoom Out"
                          className="rounded-md p-1 text-gray-300 hover:bg-white/10 disabled:opacity-40 disabled:pointer-events-none"
                        >
                          <ZoomOut className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setCalibratorZoom(1)}
                          title="Reset Zoom 100%"
                          className="px-2 text-[11px] font-bold text-gray-200 hover:text-white"
                        >
                          {Math.round(calibratorZoom * 100)}%
                        </button>
                        <button
                          type="button"
                          onClick={() => setCalibratorZoom((z) => Math.min(4, Number((z + 0.5).toFixed(1))))}
                          disabled={calibratorZoom >= 4}
                          title="Zoom In"
                          className="rounded-md p-1 text-gray-300 hover:bg-white/10 disabled:opacity-40 disabled:pointer-events-none"
                        >
                          <ZoomIn className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="inline-flex items-center rounded-lg border border-white/10 bg-black/40 p-0.5">
                        <button
                          type="button"
                          onClick={handleRemoveCurvePair}
                          disabled={corners.length <= 4}
                          title="Kurangi Titik Lengkung"
                          className="rounded-md px-2 py-1 text-[11px] font-semibold text-gray-300 hover:bg-white/10 disabled:opacity-40 disabled:pointer-events-none"
                        >
                          - Lengkung
                        </button>
                        <span className="px-1.5 text-[11px] font-bold text-pink-300">
                          {corners.length} Titik
                        </span>
                        <button
                          type="button"
                          onClick={handleAddCurvePair}
                          disabled={corners.length >= 12}
                          title="Tambah Titik Lengkung (untuk layar curved)"
                          className="rounded-md px-2 py-1 text-[11px] font-semibold text-pink-300 hover:bg-pink-500/20 disabled:opacity-40 disabled:pointer-events-none"
                        >
                          + Lengkung
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={handleAddSpace}
                        className="inline-flex items-center gap-1 rounded-lg border border-brand/40 bg-brand/15 px-2.5 py-1 text-xs font-semibold text-brand hover:bg-brand/25"
                      >
                        <Plus className="w-3 h-3" /> Tambah Space
                      </button>
                      {screens.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveSpace(safeSpaceIndex)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1 text-xs font-semibold text-red-300 hover:bg-red-500/20"
                        >
                          <Trash2 className="w-3 h-3" /> Hapus Space {safeSpaceIndex + 1}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleResetSpace}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1 text-xs text-gray-300 hover:bg-white/5"
                      >
                        <RotateCcw className="w-3 h-3" /> Reset Sudut
                      </button>
                    </div>
                  </div>

                  {screens.length > 1 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {screens.map((_, sIdx) => {
                        const isSelected = sIdx === safeSpaceIndex;
                        return (
                          <button
                            key={sIdx}
                            type="button"
                            onClick={() => setActiveSpaceIndex(sIdx)}
                            className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                              isSelected
                                ? "bg-pink-500 text-white shadow-sm"
                                : "border border-white/10 bg-white/5 text-gray-300 hover:bg-white/10"
                            }`}
                          >
                            Space {sIdx + 1}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="w-full overflow-auto max-h-[580px] rounded-xl border border-white/15 bg-black">
                    <div
                      ref={calibratorRef}
                      onPointerMove={handleCornerPointerMove}
                      onPointerUp={() => setDraggingCorner(null)}
                      onPointerLeave={() => setDraggingCorner(null)}
                      style={{ width: `${calibratorZoom * 100}%` }}
                      className="relative select-none touch-none"
                    >
                      {isBgVideo ? (
                        <video
                          key={active.backgroundImageUrl || "bg-video"}
                          ref={calibratorVideoRef}
                          src={active.backgroundImageUrl || ""}
                          autoPlay
                          loop
                          muted
                          playsInline
                          onPlay={() => setCalibratorVideoPaused(false)}
                          onPause={() => setCalibratorVideoPaused(true)}
                          className="block w-full h-auto pointer-events-none"
                        />
                      ) : (
                        <img
                          src={active.backgroundImageUrl || "/assets/mockups/billboard.jpg"}
                          alt={active.name}
                          className="block w-full h-auto pointer-events-none"
                        />
                      )}
                      <svg
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        className="absolute inset-0 w-full h-full"
                      >
                        {screens.map((sc, sIdx) => {
                          const isSelected = sIdx === safeSpaceIndex;
                          const fill = isSelected ? "rgba(236, 72, 153, 0.35)" : "rgba(236, 72, 153, 0.16)";
                          const stroke = isSelected ? "none" : "rgba(236, 72, 153, 0.6)";
                          const strokeWidth = isSelected ? 0 : 0.35;
                          const strokeDasharray = isSelected ? undefined : "1 1";
                          const className = isSelected ? "pointer-events-none" : "cursor-pointer";
                          const onClick = () => {
                            if (!isSelected) setActiveSpaceIndex(sIdx);
                          };

                          return sc.length > 4 ? (
                            <path
                              key={sIdx}
                              d={buildCurvedScreenSvgPath(sc)}
                              fill={fill}
                              stroke={stroke}
                              strokeWidth={strokeWidth}
                              strokeDasharray={strokeDasharray}
                              className={className}
                              onClick={onClick}
                            />
                          ) : (
                            <polygon
                              key={sIdx}
                              points={sc.map((p) => `${p.x},${p.y}`).join(" ")}
                              fill={fill}
                              stroke={stroke}
                              strokeWidth={strokeWidth}
                              strokeDasharray={strokeDasharray}
                              className={className}
                              onClick={onClick}
                            />
                          );
                        })}
                      </svg>
                      {corners.map((pt, idx) => {
                        const half = corners.length / 2;
                        const label =
                          corners.length === 4
                            ? String(idx + 1)
                            : idx < half
                              ? `T${idx + 1}`
                              : `B${corners.length - idx}`;
                        const title =
                          corners.length === 4
                            ? CORNER_LABELS[idx]
                            : idx < half
                              ? `Atas ${idx + 1}`
                              : `Bawah ${corners.length - idx}`;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onPointerDown={(e) => {
                              e.currentTarget.setPointerCapture(e.pointerId);
                              setDraggingCorner(idx);
                            }}
                            style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                            title={title}
                            className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#fccd03] border border-black/90 shadow cursor-grab active:cursor-grabbing flex items-center justify-center font-black leading-none text-black after:content-[''] after:absolute after:-inset-2 ${
                              corners.length > 4 ? "h-3.5 min-w-[14px] px-0.5 text-[6.5px]" : "h-2.5 w-2.5 text-[7px]"
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <span className="block text-xs font-bold uppercase tracking-wider text-emerald-400">
                    Live Preview (2D Perspective)
                  </span>
                  <Billboard2dMockupPreview
                    backgroundImageUrl={active.backgroundImageUrl}
                    cornersJson={active.cornersJson}
                    ledScanlines={active.ledScanlines}
                    productName={active.name}
                    t={tId}
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-4 border-t border-white/10 pt-4">
                {active.engineType === "3d_adsman" && (() => {
                  let parsedCfg: { defaultClass?: string; defaultCabColor?: string; defaultSpeed?: number } = {};
                  try {
                    parsedCfg = active.configJson ? JSON.parse(active.configJson) : {};
                  } catch {
                    parsedCfg = {};
                  }
                  const updateAdsmanCfg = (patch: Partial<{ defaultClass: string; defaultCabColor: string; defaultSpeed: number }>) => {
                    updateActive({
                      configJson: JSON.stringify({
                        defaultClass: parsedCfg.defaultClass || "street",
                        defaultCabColor: parsedCfg.defaultCabColor || "#00b2be",
                        defaultSpeed: typeof parsedCfg.defaultSpeed === "number" ? parsedCfg.defaultSpeed : 18,
                        ...patch,
                      }),
                    });
                  };
                  return (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 rounded-xl border border-white/10 bg-black/30 p-4">
                      <div>
                        <label className="block text-xs text-gray-400 mb-1">Default RPG Class</label>
                        <select
                          value={parsedCfg.defaultClass || "street"}
                          onChange={(e) => {
                            const nextClass = e.target.value;
                            const classDefaultColors: Record<string, string> = {
                              street: "#1cb5b2",
                              golden: "#e5be49",
                              costume: "#f8fafc",
                              ambassador: "#dc2626",
                              night: "#111827",
                            };
                            updateAdsmanCfg({
                              defaultClass: nextClass,
                              defaultCabColor: classDefaultColors[nextClass] || "#1cb5b2",
                            });
                          }}
                          className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm text-white"
                        >
                          <option value="street">MING Official (Monolith Dual)</option>
                          <option value="golden">Golden Man (Living Statue &amp; Sign)</option>
                          <option value="costume">Product Suit (3D Mascot CFD)</option>
                          <option value="ambassador">Brand Ambassador (SPG / Crew)</option>
                          <option value="night">Night Striker (Festival / LED)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-gray-400 mb-1">Default Warna Seragam</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={parsedCfg.defaultCabColor || "#00b2be"}
                            onChange={(e) => updateAdsmanCfg({ defaultCabColor: e.target.value })}
                            className="h-9 w-12 rounded-lg border border-white/10 bg-transparent cursor-pointer"
                          />
                          <input
                            type="text"
                            value={parsedCfg.defaultCabColor || "#00b2be"}
                            onChange={(e) => updateAdsmanCfg({ defaultCabColor: e.target.value })}
                            className="flex-1 rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs text-white font-mono"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs text-gray-400 mb-1">
                          Default Turntable Speed ({typeof parsedCfg.defaultSpeed === "number" ? parsedCfg.defaultSpeed : 18}°/s)
                        </label>
                        <input
                          type="range"
                          min={0}
                          max={90}
                          value={typeof parsedCfg.defaultSpeed === "number" ? parsedCfg.defaultSpeed : 18}
                          onChange={(e) => updateAdsmanCfg({ defaultSpeed: Number(e.target.value) })}
                          className="w-full accent-[#00b2be] mt-2"
                        />
                      </div>
                    </div>
                  );
                })()}
                <div className="space-y-2 pt-2">
                  <span className="block text-xs font-bold uppercase tracking-wider text-purple-400">
                    Live Preview (3D Interactive Three.js)
                  </span>
                  {active.engineType === "3d_showcase" ? (
                    <Showcase3dMockupPreview
                      key={active.id}
                      configJson={active.configJson}
                      ledScanlines={active.ledScanlines}
                      productName={active.name}
                      t={tId}
                    />
                  ) : active.engineType === "3d_adsman" ? (
                    <Adsman3dMockupPreview
                      key={active.id}
                      configJson={active.configJson}
                      ledScanlines={active.ledScanlines}
                      productName={active.name}
                      t={tId}
                    />
                  ) : (
                    <Truck3dMockupPreview
                      key={active.id}
                      configJson={active.configJson}
                      ledScanlines={active.ledScanlines}
                      productName={active.name}
                      t={tId}
                    />
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <MediaPickerModal
        isOpen={mediaOpen}
        onClose={() => setMediaOpen(false)}
        onSelect={(url) => {
          updateActive({ backgroundImageUrl: url });
          setCalibratorVideoPaused(false);
          setMediaOpen(false);
        }}
        title="Pilih Foto / Video Background Mockup"
        acceptVideo={true}
      />
    </div>
  );
}
