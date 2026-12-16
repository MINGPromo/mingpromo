"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { trackAnalyticsEvent } from "@/lib/analytics-client";

type Translate = (en: string, id: string) => string;

interface Showcase3dMockupPreviewProps {
  configJson?: string | null;
  ledScanlines?: boolean;
  productName: string;
  t: Translate;
}

const SHOWCASE_TRUCK_URL = "/assets/mockups/moled/showcase-3d.html";

export function Showcase3dMockupPreview({
  configJson,
  ledScanlines = false,
  productName,
  t,
}: Showcase3dMockupPreviewProps) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const documentRef = useRef<Document | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);
  const [height, setHeight] = useState(1000);

  const applyConfig = useCallback((doc: Document) => {
    const childWindow = doc.defaultView;
    if (!childWindow) return;
    let config: { defaultCabColor?: unknown; defaultSpeed?: unknown } = {};
    try {
      const parsed: unknown = configJson ? JSON.parse(configJson) : {};
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) config = parsed;
    } catch {
      // Invalid/empty CMS configuration keeps the HTML defaults.
    }

    const speed = doc.querySelector<HTMLInputElement>("#sliderSpeed");
    if (speed && typeof config.defaultSpeed === "number" && Number.isFinite(config.defaultSpeed)) {
      speed.value = String(Math.min(90, Math.max(0, config.defaultSpeed)));
      speed.dispatchEvent(new childWindow.Event("input", { bubbles: true }));
    }
  }, [configJson]);

  useEffect(() => {
    if (documentRef.current) applyConfig(documentRef.current);
  }, [applyConfig]);

  useEffect(() => () => cleanupRef.current?.(), []);

  const handleLoad = useCallback(() => {
    cleanupRef.current?.();
    const frame = frameRef.current;
    const doc = frame?.contentDocument;
    if (!frame || !doc?.body) return;
    documentRef.current = doc;

    const style = doc.createElement("style");
    style.dataset.mingEmbed = "true";
    style.textContent = [
      "html, body { min-height: 0; height: auto; }",
      "body { padding: 0; margin: 0; background: transparent; overflow: hidden; }",
      ".main-card { width: 100%; max-width: 100%; margin: 0; border: none; border-radius: 0; }",
      "@media (min-width: 769px) { .viewport-wrapper { height: clamp(400px, calc(var(--ming-host-viewport-height) * .6), 660px); } }",
    ].join("\n");
    doc.head.appendChild(style);

    let pendingFrame = 0;
    let disposed = false;
    const measure = () => {
      pendingFrame = 0;
      if (disposed || !doc.body) return;
      const nextHeight = Math.max(400, Math.ceil(doc.body.getBoundingClientRect().height));
      setHeight((current) => Math.abs(current - nextHeight) > 1 ? nextHeight : current);
    };
    const scheduleMeasure = () => {
      if (!disposed && !pendingFrame) pendingFrame = window.requestAnimationFrame(measure);
    };
    const updateViewport = () => {
      doc.documentElement.style.setProperty("--ming-host-viewport-height", window.innerHeight + "px");
      scheduleMeasure();
    };

    updateViewport();
    applyConfig(doc);
    trackAnalyticsEvent({
      eventType: "mockup_view",
      entitySlug: productName,
      metadata: { engine: "3d_showcase", productName },
    });

    const presetSelect = doc.querySelector<HTMLSelectElement>("#objectPresetSelect");
    const onPresetChange = () => {
      if (!presetSelect) return;
      trackAnalyticsEvent({
        eventType: "mockup_interact",
        entitySlug: productName,
        metadata: { engine: "3d_showcase", action: "preset_change", preset: presetSelect.value },
      });
    };
    presetSelect?.addEventListener("change", onPresetChange);

    const downloadBtn = doc.querySelector<HTMLButtonElement>("#btnDownload");
    const onDownloadClick = () => {
      trackAnalyticsEvent({
        eventType: "mockup_download",
        entitySlug: productName,
        metadata: { engine: "3d_showcase", preset: presetSelect?.value || "podcast" },
      });
    };
    downloadBtn?.addEventListener("click", onDownloadClick);

    const observer = new ResizeObserver(scheduleMeasure);
    observer.observe(doc.body);
    window.addEventListener("resize", updateViewport);
    doc.fonts.ready.then(scheduleMeasure);

    cleanupRef.current = () => {
      disposed = true;
      presetSelect?.removeEventListener("change", onPresetChange);
      downloadBtn?.removeEventListener("click", onDownloadClick);
      observer.disconnect();
      window.removeEventListener("resize", updateViewport);
      window.cancelAnimationFrame(pendingFrame);
      style.remove();
      if (documentRef.current === doc) documentRef.current = null;
    };
  }, [applyConfig, productName]);

  return (
    <iframe
      ref={frameRef}
      src={SHOWCASE_TRUCK_URL}
      title={t("Interactive Mobile Showcase mockup", "Mockup Mobile Showcase interaktif") + " — " + productName}
      onLoad={handleLoad}
      allow="autoplay; fullscreen"
      loading="lazy"
      className="block w-full rounded-2xl border border-slate-700/60 bg-[#0b0f17]"
      style={{ height }}
    />
  );
}
