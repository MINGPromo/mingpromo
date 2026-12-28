"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import "react-easy-crop/react-easy-crop.css";
import {
  Check,
  FlipHorizontal2,
  FlipVertical2,
  Loader2,
  RotateCcw,
  RotateCw,
  SlidersHorizontal,
  Sparkles,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
  Crop,
} from "lucide-react";
import {
  ASPECT_PRESETS,
  DEFAULT_ADJUSTMENTS,
  FILTER_PRESETS,
  buildCssFilter,
  createFlippedImageBlob,
  formatFileSize,
  loadImageElement,
  renderEditedImageBlob,
  sanitizeBaseName,
  type AspectPresetKey,
  type ImageAdjustments,
} from "@/lib/image-editor";

export interface ImageEditorOptions {
  defaultAspect?: AspectPresetKey;
  defaultCustomName?: string;
  hideNameInput?: boolean;
  confirmLabel?: string;
}

interface ImageEditorModalProps {
  isOpen: boolean;
  file: File | null;
  options?: ImageEditorOptions;
  onCancel: () => void;
  onSkip: (originalFile: File) => void;
  onApply: (editedFile: File, customName: string) => void;
}

type EditorTab = "crop" | "filter" | "adjust";

export function ImageEditorModal({
  isOpen,
  file,
  options,
  onCancel,
  onSkip,
  onApply,
}: ImageEditorModalProps) {
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [workingUrl, setWorkingUrl] = useState<string | null>(null);
  const flippedUrlRef = useRef<string | null>(null);

  const [naturalAspect, setNaturalAspect] = useState<number>(16 / 9);
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number }>({
    w: 0,
    h: 0,
  });

  const [activeTab, setActiveTab] = useState<EditorTab>("crop");
  const [aspectKey, setAspectKey] = useState<AspectPresetKey>(
    options?.defaultAspect ?? "free"
  );
  const [crop, setCrop] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);
  const [flipH, setFlipH] = useState<boolean>(false);
  const [flipV, setFlipV] = useState<boolean>(false);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);

  const [activeFilterKey, setActiveFilterKey] = useState<string>("original");
  const [adjustments, setAdjustments] = useState<ImageAdjustments>({
    ...DEFAULT_ADJUSTMENTS,
  });

  const [quality, setQuality] = useState<number>(85);
  const [customName, setCustomName] = useState<string>("");

  const [estimatedSize, setEstimatedSize] = useState<number | null>(null);
  const [isFlipping, setIsFlipping] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Create/revoke object URL when file changes
  useEffect(() => {
    if (!isOpen || !file) {
      setOriginalUrl(null);
      setWorkingUrl(null);
      return;
    }

    const url = URL.createObjectURL(file);
    setOriginalUrl(url);
    setWorkingUrl(url);
    setAspectKey(options?.defaultAspect ?? "free");
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setActiveFilterKey("original");
    setAdjustments({ ...DEFAULT_ADJUSTMENTS });
    setQuality(85);
    setActiveTab("crop");
    setEstimatedSize(null);
    setError(null);

    const initialName = options?.defaultCustomName
      ? sanitizeBaseName(options.defaultCustomName)
      : sanitizeBaseName(file.name);
    setCustomName(initialName);

    let cancelled = false;
    loadImageElement(url)
      .then((img) => {
        if (cancelled) return;
        const w = img.naturalWidth || 1600;
        const h = img.naturalHeight || 900;
        setNaturalSize({ w, h });
        setNaturalAspect(w / h);
      })
      .catch(() => {
        if (!cancelled) {
          setError("Gagal memuat pratinjau gambar.");
        }
      });

    return () => {
      cancelled = true;
      URL.revokeObjectURL(url);
      if (flippedUrlRef.current) {
        URL.revokeObjectURL(flippedUrlRef.current);
        flippedUrlRef.current = null;
      }
    };
  }, [isOpen, file, options?.defaultAspect, options?.defaultCustomName]);

  // Regenerate flipped source URL when flip state changes so crop coords match 1:1
  useEffect(() => {
    if (!originalUrl) return;
    if (!flipH && !flipV) {
      if (flippedUrlRef.current) {
        URL.revokeObjectURL(flippedUrlRef.current);
        flippedUrlRef.current = null;
      }
      setWorkingUrl(originalUrl);
      return;
    }

    let cancelled = false;
    setIsFlipping(true);
    createFlippedImageBlob(originalUrl, flipH, flipV)
      .then((blob) => {
        if (cancelled) return;
        const nextUrl = URL.createObjectURL(blob);
        if (flippedUrlRef.current) {
          URL.revokeObjectURL(flippedUrlRef.current);
        }
        flippedUrlRef.current = nextUrl;
        setWorkingUrl(nextUrl);
      })
      .catch(() => {
        if (!cancelled) setError("Gagal membalik gambar.");
      })
      .finally(() => {
        if (!cancelled) setIsFlipping(false);
      });

    return () => {
      cancelled = true;
    };
  }, [originalUrl, flipH, flipV]);

  const onCropComplete = useCallback((_: Area, pixels: Area) => {
    setCroppedAreaPixels(pixels);
  }, []);

  const cssFilter = useMemo(() => buildCssFilter(adjustments), [adjustments]);

  const effectiveAspect = useMemo(() => {
    const preset = ASPECT_PRESETS.find((p) => p.key === aspectKey);
    if (preset?.aspect) return preset.aspect;
    const isQuarterTurn = Math.abs(rotation % 180) === 90;
    return isQuarterTurn ? 1 / naturalAspect : naturalAspect;
  }, [aspectKey, rotation, naturalAspect]);

  const outputDimensions = useMemo(() => {
    if (!croppedAreaPixels) {
      return { w: naturalSize.w, h: naturalSize.h };
    }
    const cw = Math.max(1, Math.round(croppedAreaPixels.width));
    const ch = Math.max(1, Math.round(croppedAreaPixels.height));
    const scale = Math.min(1, 1920 / Math.max(cw, ch));
    return {
      w: Math.max(1, Math.round(cw * scale)),
      h: Math.max(1, Math.round(ch * scale)),
    };
  }, [croppedAreaPixels, naturalSize]);

  // Debounced WebP size estimation
  useEffect(() => {
    if (!isOpen || !workingUrl || !croppedAreaPixels || isFlipping) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const res = await renderEditedImageBlob({
          imageSrc: workingUrl,
          pixelCrop: croppedAreaPixels,
          rotation,
          adjustments,
          quality: quality / 100,
          maxDimension: 1920,
        });
        if (!cancelled) {
          setEstimatedSize(res.blob.size);
        }
      } catch {
        // Ignore silent estimation failure
      }
    }, 280);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    isOpen,
    workingUrl,
    croppedAreaPixels,
    rotation,
    adjustments,
    quality,
    isFlipping,
  ]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isExporting) {
        onCancel();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, isExporting, onCancel]);

  if (!isOpen || !file || !workingUrl) return null;

  const handleResetAll = () => {
    setAspectKey(options?.defaultAspect ?? "free");
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setActiveFilterKey("original");
    setAdjustments({ ...DEFAULT_ADJUSTMENTS });
    setQuality(85);
    setError(null);
  };

  const handleApplyPreset = (presetKey: string) => {
    const preset = FILTER_PRESETS.find((p) => p.key === presetKey);
    if (!preset) return;
    setActiveFilterKey(preset.key);
    setAdjustments({ ...preset.adjustments });
  };

  const handleAdjustChange = <K extends keyof ImageAdjustments>(
    key: K,
    value: ImageAdjustments[K]
  ) => {
    setActiveFilterKey("custom");
    setAdjustments((prev) => ({ ...prev, [key]: value }));
  };

  const handleRotate = (delta: number) => {
    setRotation((prev) => (prev + delta + 360) % 360);
  };

  const handleConfirm = async () => {
    if (!workingUrl) return;
    setIsExporting(true);
    setError(null);

    try {
      const safeCrop: Area = croppedAreaPixels ?? {
        x: 0,
        y: 0,
        width: naturalSize.w || 1200,
        height: naturalSize.h || 800,
      };

      const result = await renderEditedImageBlob({
        imageSrc: workingUrl,
        pixelCrop: safeCrop,
        rotation,
        adjustments,
        quality: quality / 100,
        maxDimension: 1920,
      });

      const ext = result.mimeType === "image/jpeg" ? "jpg" : "webp";
      const baseName = sanitizeBaseName(customName || file.name);
      const editedFile = new File([result.blob], `${baseName}.${ext}`, {
        type: result.mimeType,
        lastModified: Date.now(),
      });

      onApply(editedFile, baseName);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memproses hasil edit foto."
      );
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/85 backdrop-blur-sm p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Edit Foto"
    >
      <div className="bg-zinc-950 border border-white/15 rounded-2xl w-full max-w-5xl max-h-[94vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-4 shrink-0 bg-zinc-900/80">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-teal-400" />
              Edit Foto
            </h2>
            <p className="text-[11px] text-gray-400 truncate">
              {file.name} • Asli {formatFileSize(file.size)}
              {estimatedSize !== null && (
                <>
                  {" "}
                  &rarr;{" "}
                  <span className="text-teal-300 font-medium">
                    ~{formatFileSize(estimatedSize)} WebP ({outputDimensions.w}
                    &times;{outputDimensions.h}px)
                  </span>
                </>
              )}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleResetAll}
              disabled={isExporting}
              className="px-2.5 py-1.5 rounded-lg border border-white/10 text-xs text-gray-300 hover:text-white hover:bg-white/10 inline-flex items-center gap-1.5"
              title="Reset semua edit"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
            <button
              type="button"
              onClick={onCancel}
              disabled={isExporting}
              className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10"
              aria-label="Tutup editor"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
          {/* Left: Interactive Cropper Canvas */}
          <div className="flex-1 min-h-[300px] sm:min-h-[380px] lg:min-h-0 flex flex-col bg-black relative">
            <div className="relative flex-1 min-h-0">
              <Cropper
                image={workingUrl}
                crop={crop}
                zoom={zoom}
                rotation={rotation}
                aspect={effectiveAspect}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onRotationChange={setRotation}
                onCropComplete={onCropComplete}
                objectFit="contain"
                showGrid
                minZoom={1}
                maxZoom={3}
                mediaProps={{
                  style: {
                    filter: cssFilter,
                  },
                }}
              />
              {isFlipping && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center z-10">
                  <Loader2 className="w-6 h-6 text-teal-400 animate-spin" />
                </div>
              )}
            </div>

            {/* Bottom quick toolbar */}
            <div className="px-4 py-2.5 bg-zinc-900/90 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2 flex-1 min-w-[160px] max-w-xs">
                <ZoomOut className="w-4 h-4 text-gray-400 shrink-0" />
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.05}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-full accent-teal-400 cursor-pointer"
                  aria-label="Zoom"
                />
                <ZoomIn className="w-4 h-4 text-gray-400 shrink-0" />
                <span className="text-[11px] font-mono text-gray-300 w-9 text-right">
                  {zoom.toFixed(1)}x
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleRotate(-90)}
                  className="p-2 rounded-lg bg-white/5 hover:bg-white/15 text-gray-200 border border-white/10"
                  title="Putar 90° kiri"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleRotate(90)}
                  className="p-2 rounded-lg bg-white/5 hover:bg-white/15 text-gray-200 border border-white/10"
                  title="Putar 90° kanan"
                >
                  <RotateCw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setFlipH((v) => !v)}
                  className={`p-2 rounded-lg border transition-colors ${
                    flipH
                      ? "bg-teal-500/20 border-teal-400/50 text-teal-300"
                      : "bg-white/5 hover:bg-white/15 text-gray-200 border-white/10"
                  }`}
                  title="Flip Horizontal"
                >
                  <FlipHorizontal2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setFlipV((v) => !v)}
                  className={`p-2 rounded-lg border transition-colors ${
                    flipV
                      ? "bg-teal-500/20 border-teal-400/50 text-teal-300"
                      : "bg-white/5 hover:bg-white/15 text-gray-200 border-white/10"
                  }`}
                  title="Flip Vertical"
                >
                  <FlipVertical2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right: Controls Panel */}
          <div className="w-full lg:w-[320px] border-t lg:border-t-0 lg:border-l border-white/10 bg-zinc-900/60 flex flex-col shrink-0 max-h-[42vh] lg:max-h-none overflow-hidden">
            {/* Tabs */}
            <div className="grid grid-cols-3 border-b border-white/10 shrink-0">
              {[
                { key: "crop" as const, label: "Crop", Icon: Crop },
                { key: "filter" as const, label: "Filter", Icon: Sparkles },
                {
                  key: "adjust" as const,
                  label: "Adjust",
                  Icon: SlidersHorizontal,
                },
              ].map(({ key, label, Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveTab(key)}
                  className={`py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
                    activeTab === key
                      ? "border-teal-400 text-teal-300 bg-white/[0.04]"
                      : "border-transparent text-gray-400 hover:text-white"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              {activeTab === "crop" && (
                <>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider font-semibold text-gray-400 mb-2">
                      Rasio Gambar
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {ASPECT_PRESETS.map((preset) => (
                        <button
                          key={preset.key}
                          type="button"
                          onClick={() => {
                            setAspectKey(preset.key);
                            setCrop({ x: 0, y: 0 });
                          }}
                          className={`px-2.5 py-2 rounded-xl text-xs font-medium border transition-colors ${
                            aspectKey === preset.key
                              ? "bg-teal-500/20 border-teal-400 text-teal-200"
                              : "bg-black/40 border-white/10 text-gray-300 hover:bg-white/10"
                          }`}
                        >
                          {preset.key === "free" ? "Asli" : preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                        Sudut Putar Halus
                      </label>
                      <span className="text-[11px] font-mono text-gray-300">
                        {rotation}°
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={359}
                      step={1}
                      value={rotation}
                      onChange={(e) => setRotation(Number(e.target.value))}
                      className="w-full accent-teal-400 cursor-pointer"
                    />
                  </div>
                </>
              )}

              {activeTab === "filter" && (
                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-gray-400 mb-2">
                    Preset Filter
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {FILTER_PRESETS.map((preset) => {
                      const active = activeFilterKey === preset.key;
                      return (
                        <button
                          key={preset.key}
                          type="button"
                          onClick={() => handleApplyPreset(preset.key)}
                          className={`group rounded-xl overflow-hidden border text-center transition-all ${
                            active
                              ? "border-teal-400 ring-1 ring-teal-400/50"
                              : "border-white/10 hover:border-white/30"
                          }`}
                        >
                          <div className="h-14 w-full bg-black overflow-hidden relative">
                            <img
                              src={workingUrl}
                              alt={preset.label}
                              className="w-full h-full object-cover"
                              style={{
                                filter: buildCssFilter(preset.adjustments),
                              }}
                            />
                            {active && (
                              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-teal-400 text-black flex items-center justify-center">
                                <Check className="w-2.5 h-2.5" />
                              </span>
                            )}
                          </div>
                          <span
                            className={`block py-1 text-[11px] font-medium ${
                              active ? "text-teal-300" : "text-gray-300"
                            }`}
                          >
                            {preset.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === "adjust" && (
                <div className="space-y-4">
                  {[
                    {
                      key: "brightness" as const,
                      label: "Brightness",
                      min: 50,
                      max: 150,
                      suffix: "%",
                    },
                    {
                      key: "contrast" as const,
                      label: "Contrast",
                      min: 50,
                      max: 150,
                      suffix: "%",
                    },
                    {
                      key: "saturation" as const,
                      label: "Saturation",
                      min: 0,
                      max: 200,
                      suffix: "%",
                    },
                    {
                      key: "sepia" as const,
                      label: "Warmth / Sepia",
                      min: 0,
                      max: 100,
                      suffix: "%",
                    },
                    {
                      key: "grayscale" as const,
                      label: "Grayscale",
                      min: 0,
                      max: 100,
                      suffix: "%",
                    },
                  ].map((ctrl) => (
                    <div key={ctrl.key}>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs text-gray-300">
                          {ctrl.label}
                        </label>
                        <span className="text-[11px] font-mono text-gray-400">
                          {adjustments[ctrl.key]}
                          {ctrl.suffix}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={ctrl.min}
                        max={ctrl.max}
                        step={1}
                        value={adjustments[ctrl.key]}
                        onChange={(e) =>
                          handleAdjustChange(ctrl.key, Number(e.target.value))
                        }
                        className="w-full accent-teal-400 cursor-pointer"
                      />
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() => handleApplyPreset("original")}
                    className="w-full py-1.5 rounded-lg border border-white/10 text-xs text-gray-300 hover:bg-white/10"
                  >
                    Reset Warna & Cahaya
                  </button>
                </div>
              )}

              {/* Output Settings (always accessible) */}
              <div className="pt-4 border-t border-white/10 space-y-3">
                {!options?.hideNameInput && (
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider font-semibold text-gray-400 mb-1.5">
                      Nama File (SEO)
                    </label>
                    <div className="flex items-center">
                      <input
                        type="text"
                        value={customName}
                        onChange={(e) => setCustomName(e.target.value)}
                        placeholder="banner-promo"
                        className="flex-1 min-w-0 bg-black/50 border border-white/10 rounded-l-lg px-3 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-teal-400"
                      />
                      <span className="bg-zinc-800 border border-l-0 border-white/10 rounded-r-lg px-2 py-1.5 text-[11px] text-gray-400 font-mono">
                        .webp
                      </span>
                    </div>
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                      Kualitas WebP
                    </label>
                    <span className="text-[11px] font-mono text-teal-300">
                      {quality}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={100}
                    step={5}
                    value={quality}
                    onChange={(e) => setQuality(Number(e.target.value))}
                    className="w-full accent-teal-400 cursor-pointer"
                  />
                </div>
              </div>

              {error && (
                <div className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-300">
                  {error}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-white/10 bg-zinc-900/90 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onCancel}
            disabled={isExporting}
            className="px-4 py-2 rounded-xl border border-white/10 text-sm text-gray-300 hover:bg-white/10 disabled:opacity-50"
          >
            Batal
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onSkip(file)}
              disabled={isExporting}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-medium disabled:opacity-50"
            >
              Upload Asli
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={isExporting || isFlipping}
              className="px-5 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-50"
            >
              {isExporting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Memproses...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  {options?.confirmLabel || "Simpan & Upload"}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
