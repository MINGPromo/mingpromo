"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, ImagePlus, RotateCcw, ShieldCheck, Sparkles, Upload } from "lucide-react";
import { parseMockupCorners, type MockupCornerPoint } from "@/lib/mockup-defaults";

type Translate = (en: string, id: string) => string;

interface Billboard2dMockupPreviewProps {
  backgroundImageUrl?: string | null;
  cornersJson?: string | null;
  ledScanlines?: boolean;
  productName: string;
  t: Translate;
}

function bilerp(pts: MockupCornerPoint[], u: number, v: number): MockupCornerPoint {
  const [tl, tr, br, bl] = pts;
  const topX = tl.x + (tr.x - tl.x) * u;
  const topY = tl.y + (tr.y - tl.y) * u;
  const botX = bl.x + (br.x - bl.x) * u;
  const botY = bl.y + (br.y - bl.y) * u;
  return {
    x: topX + (botX - topX) * v,
    y: topY + (botY - topY) * v,
  };
}

function drawTexturedTriangle(
  ctx: CanvasRenderingContext2D,
  img: CanvasImageSource,
  sx0: number,
  sy0: number,
  sx1: number,
  sy1: number,
  sx2: number,
  sy2: number,
  dx0: number,
  dy0: number,
  dx1: number,
  dy1: number,
  dx2: number,
  dy2: number
) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(dx0, dy0);
  ctx.lineTo(dx1, dy1);
  ctx.lineTo(dx2, dy2);
  ctx.closePath();
  ctx.clip();

  const denom = sx0 * (sy2 - sy1) - sx1 * sy2 + sx2 * sy1 + (sx1 - sx2) * sy0;
  if (Math.abs(denom) > 1e-6) {
    const m11 = -(sy0 * (dx2 - dx1) - sy1 * dx2 + sy2 * dx1 + (sy1 - sy2) * dx0) / denom;
    const m12 = (sy1 * dy2 + sy0 * (dy1 - dy2) - sy2 * dy1 + (sy2 - sy1) * dy0) / denom;
    const m21 = (sx0 * (dx2 - dx1) - sx1 * dx2 + sx2 * dx1 + (sx1 - sx2) * dx0) / denom;
    const m22 = -(sx1 * dy2 + sx0 * (dy1 - dy2) - sx2 * dy1 + (sx2 - sx1) * dy0) / denom;
    const dx =
      (sx0 * (sy2 * dx1 - sy1 * dx2) + sy0 * (sx1 * dx2 - sx2 * dx1) + (sx2 * sy1 - sx1 * sy2) * dx0) /
      denom;
    const dy =
      (sx0 * (sy2 * dy1 - sy1 * dy2) + sy0 * (sx1 * dy2 - sx2 * dy1) + (sx2 * sy1 - sx1 * sy2) * dy0) /
      denom;

    ctx.transform(m11, m12, m21, m22, dx, dy);
    ctx.drawImage(img, 0, 0);
  }
  ctx.restore();
}

export function Billboard2dMockupPreview({
  backgroundImageUrl,
  cornersJson,
  ledScanlines = false,
  productName,
  t,
}: Billboard2dMockupPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const offscreenRef = useRef<HTMLCanvasElement | null>(null);
  const bgImgRef = useRef<HTMLImageElement | null>(null);
  const adImgRef = useRef<HTMLImageElement | null>(null);
  const adVideoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const blobUrlRef = useRef<string | null>(null);

  const [mediaType, setMediaType] = useState<"image" | "video" | null>(null);
  const [fitMode, setFitMode] = useState<"cover" | "contain" | "stretch">("cover");
  const [zoom, setZoom] = useState(100);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [scanlines, setScanlines] = useState(ledScanlines);
  const [dragActive, setDragActive] = useState(false);

  const corners = parseMockupCorners(cornersJson);
  const bgUrl = backgroundImageUrl || "/assets/mockups/billboard.jpg";

  useEffect(() => {
    setScanlines(ledScanlines);
  }, [ledScanlines]);

  useEffect(() => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      bgImgRef.current = img;
    };
    img.src = bgUrl;
  }, [bgUrl]);

  useEffect(() => {
    return () => {
      if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
    };
  }, []);

  const handleFile = useCallback((file: File) => {
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = null;
    }
    const url = URL.createObjectURL(file);
    blobUrlRef.current = url;

    if (file.type.startsWith("video/")) {
      const video = adVideoRef.current ?? document.createElement("video");
      video.src = url;
      video.loop = true;
      video.muted = true;
      video.playsInline = true;
      video.play().catch(() => {});
      adVideoRef.current = video;
      adImgRef.current = null;
      setMediaType("video");
    } else if (file.type.startsWith("image/")) {
      const img = new window.Image();
      img.onload = () => {
        adImgRef.current = img;
        setMediaType("image");
      };
      img.src = url;
      adVideoRef.current = null;
    }
  }, []);

  const renderFrame = useCallback(
    (targetCanvas: HTMLCanvasElement, timeSec: number) => {
      const ctx = targetCanvas.getContext("2d");
      if (!ctx) return;

      const bg = bgImgRef.current;
      const w = targetCanvas.width;
      const h = targetCanvas.height;

      ctx.clearRect(0, 0, w, h);
      if (bg && bg.naturalWidth > 0) {
        ctx.drawImage(bg, 0, 0, w, h);
      } else {
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(0, 0, w, h);
      }

      if (!offscreenRef.current) {
        offscreenRef.current = document.createElement("canvas");
        offscreenRef.current.width = 960;
        offscreenRef.current.height = 540;
      }
      const off = offscreenRef.current;
      const offCtx = off.getContext("2d");
      if (!offCtx) return;

      const ow = off.width;
      const oh = off.height;
      offCtx.fillStyle = "#090d16";
      offCtx.fillRect(0, 0, ow, oh);

      const src =
        mediaType === "video"
          ? adVideoRef.current
          : mediaType === "image"
            ? adImgRef.current
            : null;
      const srcW =
        mediaType === "video"
          ? adVideoRef.current?.videoWidth || 0
          : adImgRef.current?.naturalWidth || 0;
      const srcH =
        mediaType === "video"
          ? adVideoRef.current?.videoHeight || 0
          : adImgRef.current?.naturalHeight || 0;

      if (src && srcW > 0 && srcH > 0) {
        let baseW = ow;
        let baseH = oh;
        if (fitMode === "contain") {
          const s = Math.min(ow / srcW, oh / srcH);
          baseW = srcW * s;
          baseH = srcH * s;
        } else if (fitMode === "cover") {
          const s = Math.max(ow / srcW, oh / srcH);
          baseW = srcW * s;
          baseH = srcH * s;
        }
        const z = zoom / 100;
        const dw = baseW * z;
        const dh = baseH * z;
        const dx = (ow - dw) / 2 + (panX / 100) * ow * z;
        const dy = (oh - dh) / 2 + (panY / 100) * oh * z;
        offCtx.drawImage(src, dx, dy, dw, dh);
      } else {
        const grad = offCtx.createLinearGradient(0, 0, ow, oh);
        grad.addColorStop(0, "#0f172a");
        grad.addColorStop(0.5, "#00838c");
        grad.addColorStop(1, "#090d16");
        offCtx.fillStyle = grad;
        offCtx.fillRect(0, 0, ow, oh);

        offCtx.strokeStyle = "rgba(0, 178, 190, 0.35)";
        offCtx.lineWidth = 4;
        offCtx.strokeRect(20, 20, ow - 40, oh - 40);

        const pulse = 0.85 + 0.15 * Math.sin(timeSec * 2.5);
        offCtx.fillStyle = `rgba(255, 255, 255, ${pulse})`;
        offCtx.textAlign = "center";
        offCtx.textBaseline = "middle";
        offCtx.font = '800 44px "Plus Jakarta Sans", sans-serif';
        offCtx.fillText(productName.toUpperCase(), ow / 2, oh / 2 - 28);
        offCtx.fillStyle = "#fccd03";
        offCtx.font = '700 24px "Plus Jakarta Sans", sans-serif';
        offCtx.fillText(
          t("Upload Your Ad Image or Video to Preview", "Upload Gambar / Video Iklan Anda untuk Preview"),
          ow / 2,
          oh / 2 + 28
        );
      }

      if (scanlines) {
        offCtx.fillStyle = "rgba(0, 0, 0, 0.24)";
        for (let y = 0; y < oh; y += 5) offCtx.fillRect(0, y, ow, 1);
        for (let x = 0; x < ow; x += 5) offCtx.fillRect(x, 0, 1, oh);
      }

      const pxCorners = corners.map((pt) => ({
        x: (pt.x / 100) * w,
        y: (pt.y / 100) * h,
      }));

      const steps = 8;
      for (let iy = 0; iy < steps; iy++) {
        const v0 = iy / steps;
        const v1 = (iy + 1) / steps;
        for (let ix = 0; ix < steps; ix++) {
          const u0 = ix / steps;
          const u1 = (ix + 1) / steps;

          const p00 = bilerp(pxCorners, u0, v0);
          const p10 = bilerp(pxCorners, u1, v0);
          const p01 = bilerp(pxCorners, u0, v1);
          const p11 = bilerp(pxCorners, u1, v1);

          const su0 = u0 * ow;
          const su1 = u1 * ow;
          const sv0 = v0 * oh;
          const sv1 = v1 * oh;

          drawTexturedTriangle(ctx, off, su0, sv0, su1, sv0, su1, sv1, p00.x, p00.y, p10.x, p10.y, p11.x, p11.y);
          drawTexturedTriangle(ctx, off, su0, sv0, su1, sv1, su0, sv1, p00.x, p00.y, p11.x, p11.y, p01.x, p01.y);
        }
      }
    },
    [corners, fitMode, mediaType, panX, panY, productName, scanlines, t, zoom]
  );

  useEffect(() => {
    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const canvas = canvasRef.current;
      if (canvas) {
        const bg = bgImgRef.current;
        if (bg && bg.naturalWidth > 0) {
          const targetW = 1120;
          const targetH = Math.round((bg.naturalHeight / bg.naturalWidth) * targetW);
          if (canvas.width !== targetW || canvas.height !== targetH) {
            canvas.width = targetW;
            canvas.height = targetH;
          }
        }
        renderFrame(canvas, (now - start) / 1000);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [renderFrame]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `ming-mockup-${productName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className="w-full rounded-2xl border border-slate-200 bg-slate-950 text-white overflow-hidden shadow-xl">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-slate-900/90 px-4 py-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
          <ShieldCheck className="h-4 w-4" />
          <span>{t("100% Private in Browser — Files stay on your device", "100% Privat di Browser — File tidak diunggah ke server")}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00b2be] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#009aa6] transition-colors"
          >
            <Upload className="h-3.5 w-3.5" />
            {t("Upload Ad Image / Video", "Upload Gambar / Video Iklan")}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#fccd03] px-3.5 py-2 text-xs font-bold text-slate-900 hover:bg-[#e5b900] transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            {t("Download PNG", "Unduh PNG")}
          </button>
        </div>
      </div>

      {/* Interactive Canvas Viewport */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
        }}
        className={`relative w-full bg-black ${dragActive ? "ring-2 ring-[#00b2be]" : ""}`}
      >
        <canvas ref={canvasRef} width={1120} height={630} className="block w-full h-auto" />
        {!mediaType && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/75 border border-white/20 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-black"
          >
            <ImagePlus className="h-3.5 w-3.5 text-[#fccd03]" />
            {t("Drop or click to test your artwork", "Tarik atau klik untuk uji materi iklan")}
          </button>
        )}
      </div>

      {/* Controls Bar */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3 border-t border-white/10 bg-slate-900/90 px-4 py-3 text-xs">
        <label className="space-y-1">
          <span className="text-slate-400">Fit Mode</span>
          <select
            value={fitMode}
            onChange={(e) => setFitMode(e.target.value as "cover" | "contain" | "stretch")}
            className="w-full rounded-lg border border-white/10 bg-black/40 px-2.5 py-1.5 text-white"
          >
            <option value="cover">Cover (Fill)</option>
            <option value="contain">Contain (Fit)</option>
            <option value="stretch">Stretch</option>
          </select>
        </label>

        <label className="space-y-1">
          <span className="text-slate-400">Zoom ({zoom}%)</span>
          <input
            type="range"
            min={50}
            max={200}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="w-full accent-[#00b2be]"
          />
        </label>

        <label className="space-y-1">
          <span className="text-slate-400">Pan X ({panX}%)</span>
          <input
            type="range"
            min={-50}
            max={50}
            value={panX}
            onChange={(e) => setPanX(Number(e.target.value))}
            className="w-full accent-[#00b2be]"
          />
        </label>

        <label className="space-y-1">
          <span className="text-slate-400">Pan Y ({panY}%)</span>
          <input
            type="range"
            min={-50}
            max={50}
            value={panY}
            onChange={(e) => setPanY(Number(e.target.value))}
            className="w-full accent-[#00b2be]"
          />
        </label>

        <div className="flex items-end justify-between gap-2">
          <label className="inline-flex items-center gap-1.5 cursor-pointer py-1.5">
            <input
              type="checkbox"
              checked={scanlines}
              onChange={(e) => setScanlines(e.target.checked)}
              className="accent-[#00b2be]"
            />
            <Sparkles className="h-3.5 w-3.5 text-[#fccd03]" />
            <span>LED Grid</span>
          </label>
          <button
            type="button"
            onClick={() => {
              setZoom(100);
              setPanX(0);
              setPanY(0);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1.5 text-slate-300 hover:bg-white/5"
          >
            <RotateCcw className="h-3 w-3" /> Reset
          </button>
        </div>
      </div>
    </div>
  );
}
