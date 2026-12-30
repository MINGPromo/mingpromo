"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Download, Film, ImagePlus, Loader2, Pause, Play, RotateCcw, Sparkles, Upload } from "lucide-react";
import {
  evalCurveAtU,
  isMockupVideoUrl,
  parseMockupScreens,
  sampleCatmullRomCurve,
  type MockupCornerPoint,
} from "@/lib/mockup-defaults";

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

function expandVertexFromCentroid(x: number, y: number, cx: number, cy: number, px: number): [number, number] {
  const vx = x - cx;
  const vy = y - cy;
  const len = Math.hypot(vx, vy);
  if (len < 1e-4) return [x, y];
  return [x + (vx / len) * px, y + (vy / len) * px];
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
  const cx = (dx0 + dx1 + dx2) / 3;
  const cy = (dy0 + dy1 + dy2) / 3;
  const [cdx0, cdy0] = expandVertexFromCentroid(dx0, dy0, cx, cy, 0.75);
  const [cdx1, cdy1] = expandVertexFromCentroid(dx1, dy1, cx, cy, 0.75);
  const [cdx2, cdy2] = expandVertexFromCentroid(dx2, dy2, cx, cy, 0.75);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cdx0, cdy0);
  ctx.lineTo(cdx1, cdy1);
  ctx.lineTo(cdx2, cdy2);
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
  const bgVideoRef = useRef<HTMLVideoElement | null>(null);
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
  const [bgVideoReady, setBgVideoReady] = useState(false);
  const [bgVideoPaused, setBgVideoPaused] = useState(false);
  const [bgAutoplayBlocked, setBgAutoplayBlocked] = useState(false);

  const screens = useMemo(() => parseMockupScreens(cornersJson), [cornersJson]);
  const bgUrl = backgroundImageUrl || "/assets/mockups/billboard.jpg";
  const isBgVideo = useMemo(() => isMockupVideoUrl(bgUrl), [bgUrl]);

  useEffect(() => {
    setScanlines(ledScanlines);
  }, [ledScanlines]);

  useEffect(() => {
    if (!isBgVideo) {
      if (bgVideoRef.current) {
        bgVideoRef.current.pause();
        bgVideoRef.current.removeAttribute("src");
        bgVideoRef.current.load();
        bgVideoRef.current = null;
      }
      setBgVideoReady(true);
      setBgVideoPaused(false);
      setBgAutoplayBlocked(false);

      const img = new window.Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        bgImgRef.current = img;
      };
      img.src = bgUrl;
      return;
    }

    bgImgRef.current = null;
    setBgVideoReady(false);
    setBgVideoPaused(false);
    setBgAutoplayBlocked(false);

    const video = document.createElement("video");
    video.crossOrigin = "anonymous";
    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    video.playsInline = true;
    video.autoplay = true;
    video.preload = "auto";
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");

    let disposed = false;

    const tryPlay = () => {
      if (disposed) return;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          if (!disposed) {
            setBgAutoplayBlocked(true);
            setBgVideoPaused(true);
          }
        });
      }
    };

    const handleReady = () => {
      if (disposed) return;
      setBgVideoReady(true);
      tryPlay();
    };
    const handlePlay = () => {
      if (disposed) return;
      setBgVideoPaused(false);
      setBgAutoplayBlocked(false);
    };
    const handlePause = () => {
      if (disposed) return;
      setBgVideoPaused(true);
    };

    video.addEventListener("loadeddata", handleReady);
    video.addEventListener("canplay", handleReady);
    video.addEventListener("play", handlePlay);
    video.addEventListener("pause", handlePause);

    video.src = bgUrl;
    video.load();
    bgVideoRef.current = video;

    return () => {
      disposed = true;
      video.removeEventListener("loadeddata", handleReady);
      video.removeEventListener("canplay", handleReady);
      video.removeEventListener("play", handlePlay);
      video.removeEventListener("pause", handlePause);
      video.pause();
      video.removeAttribute("src");
      video.load();
      if (bgVideoRef.current === video) bgVideoRef.current = null;
    };
  }, [bgUrl, isBgVideo]);

  const toggleBgVideo = useCallback(() => {
    const video = bgVideoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, []);

  const ensureBgVideoPlaying = useCallback(() => {
    const video = bgVideoRef.current;
    if (video && bgAutoplayBlocked && video.paused) {
      video.play().catch(() => {});
    }
  }, [bgAutoplayBlocked]);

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
      video.play().catch(() => { });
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

      const w = targetCanvas.width;
      const h = targetCanvas.height;

      ctx.clearRect(0, 0, w, h);
      if (isBgVideo) {
        const bgVid = bgVideoRef.current;
        if (bgVid && bgVid.readyState >= 2 && bgVid.videoWidth > 0) {
          ctx.drawImage(bgVid, 0, 0, w, h);
        } else {
          ctx.fillStyle = "#0b1220";
          ctx.fillRect(0, 0, w, h);
        }
      } else {
        const bg = bgImgRef.current;
        if (bg && bg.naturalWidth > 0) {
          ctx.drawImage(bg, 0, 0, w, h);
        } else {
          ctx.fillStyle = "#0f172a";
          ctx.fillRect(0, 0, w, h);
        }
      }

      // Compute primary screen aspect ratio so portrait & landscape LEDs render crisp & unstretched!
      const primary = screens[0];
      let targetOffW = 960;
      let targetOffH = 540;
      if (primary && primary.length >= 4) {
        const half = primary.length / 2;
        const tl = primary[0];
        const tr = primary[half - 1];
        const br = primary[half];
        const bl = primary[primary.length - 1];
        const avgW =
          (Math.hypot(((tr.x - tl.x) / 100) * w, ((tr.y - tl.y) / 100) * h) +
            Math.hypot(((br.x - bl.x) / 100) * w, ((br.y - bl.y) / 100) * h)) /
          2;
        const avgH =
          (Math.hypot(((bl.x - tl.x) / 100) * w, ((bl.y - tl.y) / 100) * h) +
            Math.hypot(((br.x - tr.x) / 100) * w, ((br.y - tr.y) / 100) * h)) /
          2;
        if (avgW > 10 && avgH > 10) {
          const aspect = Math.max(0.42, Math.min(2.6, avgW / avgH));
          if (aspect >= 1) {
            targetOffW = 960;
            targetOffH = Math.round(960 / aspect);
          } else {
            targetOffH = 960;
            targetOffW = Math.round(960 * aspect);
          }
        }
      }

      if (!offscreenRef.current) {
        offscreenRef.current = document.createElement("canvas");
      }
      const off = offscreenRef.current;
      if (off.width !== targetOffW || off.height !== targetOffH) {
        off.width = targetOffW;
        off.height = targetOffH;
      }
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
        // Vibrant default LED placeholder (instead of flat blank white)
        const minSide = Math.min(ow, oh);
        const grad = offCtx.createRadialGradient(
          ow * 0.5,
          oh * 0.45,
          minSide * 0.08,
          ow * 0.5,
          oh * 0.5,
          Math.max(ow, oh) * 0.72
        );
        grad.addColorStop(0, "#109ea8");
        grad.addColorStop(0.52, "#0b3b54");
        grad.addColorStop(1, "#071426");
        offCtx.fillStyle = grad;
        offCtx.fillRect(0, 0, ow, oh);

        // Subtle animated diagonal sheen across the LED screen
        const sweep = ((timeSec * 0.22) % 1.8) - 0.4;
        const sheen = offCtx.createLinearGradient(
          ow * (sweep - 0.25),
          0,
          ow * (sweep + 0.25),
          oh
        );
        sheen.addColorStop(0, "rgba(255,255,255,0)");
        sheen.addColorStop(0.5, "rgba(255,255,255,0.12)");
        sheen.addColorStop(1, "rgba(255,255,255,0)");
        offCtx.fillStyle = sheen;
        offCtx.fillRect(0, 0, ow, oh);

        const pad = Math.round(minSide * 0.045);
        offCtx.strokeStyle = "rgba(0, 210, 223, 0.55)";
        offCtx.lineWidth = Math.max(3, Math.round(minSide * 0.01));
        offCtx.strokeRect(pad, pad, ow - pad * 2, oh - pad * 2);

        offCtx.textAlign = "center";
        offCtx.textBaseline = "middle";
        const headlineSize = Math.max(28, Math.round(minSide * 0.115));
        const subSize = Math.max(16, Math.round(minSide * 0.055));
        const metaSize = Math.max(13, Math.round(minSide * 0.04));

        offCtx.fillStyle = "#ffffff";
        offCtx.font = `800 ${headlineSize}px sans-serif`;
        offCtx.fillText(t("YOUR BRAND", "IKLAN ANDA"), ow * 0.5, oh * 0.42);
        offCtx.fillStyle = "#fccd03";
        offCtx.fillText(t("HERE", "DI SINI"), ow * 0.5, oh * 0.42 + headlineSize * 1.12);

        offCtx.fillStyle = "#e0f2fe";
        offCtx.font = `700 ${subSize}px sans-serif`;
        offCtx.fillText(
          t("Upload Artwork / Video", "Upload Desain / Video"),
          ow * 0.5,
          oh * 0.72
        );
        offCtx.fillStyle = "rgba(186, 230, 253, 0.85)";
        offCtx.font = `600 ${metaSize}px sans-serif`;
        offCtx.fillText("JPG • PNG • WebP • MP4", ow * 0.5, oh * 0.72 + subSize * 1.45);
      }

      if (scanlines) {
        offCtx.fillStyle = "rgba(0, 0, 0, 0.065)";
        for (let y = 0; y < oh; y += 6) offCtx.fillRect(0, y, ow, 1);
        for (let x = 0; x < ow; x += 6) offCtx.fillRect(x, 0, 1, oh);
      }

      for (const screenCorners of screens) {
        const pxCorners = screenCorners.map((pt) => ({
          x: (pt.x / 100) * w,
          y: (pt.y / 100) * h,
        }));

        const isCurved = pxCorners.length > 4;
        const uSteps = isCurved ? 20 : 12;
        const vSteps = isCurved ? 8 : 12;

        let evalPoint: (u: number, v: number) => MockupCornerPoint;

        ctx.save();
        ctx.beginPath();

        if (isCurved) {
          const half = pxCorners.length / 2;
          const topPts = pxCorners.slice(0, half);
          const botPts = pxCorners.slice(half).reverse();
          const topSamples = sampleCatmullRomCurve(topPts, 16);
          const botSamples = sampleCatmullRomCurve(botPts, 16);

          topSamples.forEach((pt, idx) => {
            if (idx === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          });
          for (let i = botSamples.length - 1; i >= 0; i--) {
            ctx.lineTo(botSamples[i].x, botSamples[i].y);
          }

          evalPoint = (u: number, v: number) => {
            const top = evalCurveAtU(topSamples, u);
            const bot = evalCurveAtU(botSamples, u);
            return {
              x: top.x * (1 - v) + bot.x * v,
              y: top.y * (1 - v) + bot.y * v,
            };
          };
        } else {
          ctx.moveTo(pxCorners[0].x, pxCorners[0].y);
          ctx.lineTo(pxCorners[1].x, pxCorners[1].y);
          ctx.lineTo(pxCorners[2].x, pxCorners[2].y);
          ctx.lineTo(pxCorners[3].x, pxCorners[3].y);
          evalPoint = (u: number, v: number) => bilerp(pxCorners, u, v);
        }

        ctx.closePath();
        ctx.clip();

        for (let iy = 0; iy < vSteps; iy++) {
          const v0 = iy / vSteps;
          const v1 = (iy + 1) / vSteps;
          for (let ix = 0; ix < uSteps; ix++) {
            const u0 = ix / uSteps;
            const u1 = (ix + 1) / uSteps;

            const p00 = evalPoint(u0, v0);
            const p10 = evalPoint(u1, v0);
            const p01 = evalPoint(u0, v1);
            const p11 = evalPoint(u1, v1);

            const su0 = u0 * ow;
            const su1 = u1 * ow;
            const sv0 = v0 * oh;
            const sv1 = v1 * oh;

            drawTexturedTriangle(ctx, off, su0, sv0, su1, sv0, su1, sv1, p00.x, p00.y, p10.x, p10.y, p11.x, p11.y);
            drawTexturedTriangle(ctx, off, su0, sv0, su1, sv1, su0, sv1, p00.x, p00.y, p11.x, p11.y, p01.x, p01.y);
          }
        }

        ctx.restore();
      }
    },
    [fitMode, isBgVideo, mediaType, panX, panY, productName, scanlines, screens, t, zoom]
  );

  useEffect(() => {
    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const canvas = canvasRef.current;
      if (canvas) {
        let srcW = 0;
        let srcH = 0;
        if (isBgVideo) {
          const bgVid = bgVideoRef.current;
          if (bgVid && bgVid.videoWidth > 0 && bgVid.videoHeight > 0) {
            srcW = bgVid.videoWidth;
            srcH = bgVid.videoHeight;
          }
        } else {
          const bg = bgImgRef.current;
          if (bg && bg.naturalWidth > 0 && bg.naturalHeight > 0) {
            srcW = bg.naturalWidth;
            srcH = bg.naturalHeight;
          }
        }
        if (srcW > 0 && srcH > 0) {
          const targetW = 1120;
          const targetH = Math.round((srcH / srcW) * targetW);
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
  }, [isBgVideo, renderFrame]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `ming-mockup-${productName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className="ming-mockup-card">
      {/* Top Toolbar */}
      <div className="ming-mockup-toolbar">

        <div className="ming-mockup-actions">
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
            className="ming-mockup-btn ming-mockup-btn--upload"
          >
            <Upload className="h-3.5 w-3.5 shrink-0" />
            <span>{t("Upload Ad Image / Video", "Upload Gambar / Video Iklan")}</span>
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="ming-mockup-btn ming-mockup-btn--download"
          >
            <Download className="h-3.5 w-3.5 shrink-0" />
            <span>{t("Download PNG", "Unduh PNG")}</span>
          </button>
          {isBgVideo && (
            <button
              type="button"
              onClick={toggleBgVideo}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
            >
              {bgVideoPaused ? (
                <>
                  <Play className="h-3.5 w-3.5 shrink-0 text-[#00d2df]" />
                  <span>{t("Play Video", "Putar Video")}</span>
                </>
              ) : (
                <>
                  <Pause className="h-3.5 w-3.5 shrink-0 text-[#00d2df]" />
                  <span>{t("Pause Video", "Jeda Video")}</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Interactive Canvas Viewport */}
      <div
        onClick={ensureBgVideoPlaying}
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
        {isBgVideo && !bgVideoReady && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#07101f]/80 text-white backdrop-blur-xs">
            <Loader2 className="h-6 w-6 animate-spin text-[#00d2df]" />
            <span className="text-xs font-semibold tracking-wide text-slate-200">
              {t("Loading live video mockup...", "Memuat video mockup...")}
            </span>
          </div>
        )}
        {isBgVideo && bgVideoReady && bgAutoplayBlocked && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleBgVideo();
            }}
            className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/75 px-3.5 py-1.5 text-xs font-bold text-white shadow-lg backdrop-blur-md hover:bg-black/90"
          >
            <Play className="h-3.5 w-3.5 text-[#fccd03]" />
            <span>{t("Tap to Play Live Video", "Klik untuk Putar Video")}</span>
          </button>
        )}
        {isBgVideo && bgVideoReady && !bgAutoplayBlocked && (
          <div className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-100 backdrop-blur-md">
            <Film className="h-3 w-3 text-[#00d2df]" />
            <span>{bgVideoPaused ? t("Paused", "Dijeda") : t("Live Video", "Video Aktif")}</span>
          </div>
        )}
        {!mediaType && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="ming-mockup-drop-badge"
          >
            <ImagePlus className="h-3.5 w-3.5 shrink-0 text-[#fccd03]" />
            <span>{t("Drop or click to test your artwork", "Tarik atau klik untuk uji materi iklan")}</span>
          </button>
        )}
      </div>

      {/* Controls Bar */}
      <div className="ming-mockup-controls">
        <label className="ming-mockup-control">
          <span className="ming-mockup-control-label">Fit Mode</span>
          <select
            value={fitMode}
            onChange={(e) => setFitMode(e.target.value as "cover" | "contain" | "stretch")}
            className="ming-mockup-select"
          >
            <option value="cover">Cover (Fill)</option>
            <option value="contain">Contain (Fit)</option>
            <option value="stretch">Stretch</option>
          </select>
        </label>

        <label className="ming-mockup-control">
          <span className="ming-mockup-control-head">
            <span className="ming-mockup-control-label">Zoom</span>
            <span className="ming-mockup-control-val">{zoom}%</span>
          </span>
          <input
            type="range"
            min={50}
            max={200}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="ming-mockup-range"
          />
        </label>

        <label className="ming-mockup-control">
          <span className="ming-mockup-control-head">
            <span className="ming-mockup-control-label">Pan X</span>
            <span className="ming-mockup-control-val">{panX}%</span>
          </span>
          <input
            type="range"
            min={-50}
            max={50}
            value={panX}
            onChange={(e) => setPanX(Number(e.target.value))}
            className="ming-mockup-range"
          />
        </label>

        <label className="ming-mockup-control">
          <span className="ming-mockup-control-head">
            <span className="ming-mockup-control-label">Pan Y</span>
            <span className="ming-mockup-control-val">{panY}%</span>
          </span>
          <input
            type="range"
            min={-50}
            max={50}
            value={panY}
            onChange={(e) => setPanY(Number(e.target.value))}
            className="ming-mockup-range"
          />
        </label>

        <div className="ming-mockup-footer-actions">
          <label className="ming-mockup-checkbox">
            <input
              type="checkbox"
              checked={scanlines}
              onChange={(e) => setScanlines(e.target.checked)}
              className="accent-[#00b2be]"
            />
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#fccd03]" />
            <span>LED Grid</span>
          </label>
          <button
            type="button"
            onClick={() => {
              setZoom(100);
              setPanX(0);
              setPanY(0);
            }}
            className="ming-mockup-reset-btn"
          >
            <RotateCcw className="h-3 w-3 shrink-0" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
}
