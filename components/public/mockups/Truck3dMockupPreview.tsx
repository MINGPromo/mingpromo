"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Translate = (en: string, id: string) => string;

interface Truck3dMockupPreviewProps {
  configJson?: string | null;
  ledScanlines?: boolean;
  productName: string;
  t: Translate;
}

const ORIGINAL_TRUCK_URL = "/assets/mockups/moled/truck-3d.html";

export function Truck3dMockupPreview({
  configJson,
  ledScanlines = true,
  productName,
  t,
}: Truck3dMockupPreviewProps) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const documentRef = useRef<Document | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);
  const [height, setHeight] = useState(1000);

  // Use the original controls and their existing event handlers. No renderer,
  // Three.js imports or animation loop runs in the React parent.
  const applyConfig = useCallback((doc: Document) => {
    const childWindow = doc.defaultView;
    if (!childWindow) return;
    let config: { defaultCabColor?: unknown; defaultSpeed?: unknown } = {};
    try {
      const parsed: unknown = configJson ? JSON.parse(configJson) : {};
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) config = parsed;
    } catch {
      // Invalid/empty CMS configuration keeps the original HTML defaults.
    }

    const speed = doc.querySelector<HTMLInputElement>("#sliderSpeed");
    if (speed && typeof config.defaultSpeed === "number" && Number.isFinite(config.defaultSpeed)) {
      speed.value = String(Math.min(90, Math.max(0, config.defaultSpeed)));
      speed.dispatchEvent(new childWindow.Event("input", { bubbles: true }));
    }

    if (typeof config.defaultCabColor === "string" && /^#[0-9a-f]{6}$/i.test(config.defaultCabColor)) {
      const color = config.defaultCabColor;
      const swatches = Array.from(doc.querySelectorAll<HTMLButtonElement>("#cabinSwatches .swatch-btn"));
      const matching = swatches.find((button) => button.dataset.color?.toLowerCase() === color.toLowerCase());
      const button = matching ?? swatches[0];
      if (button) {
        // The original swatch handler reads data-color synchronously, so even
        // an arbitrary CMS color can use that handler without changing the app.
        const original = button.dataset.color;
        button.dataset.color = color;
        button.click();
        button.dataset.color = original;
        if (!matching) button.classList.remove("active");
      }
    }

    const grid = doc.querySelector<HTMLSelectElement>("#ledGridSelect");
    if (grid) {
      grid.value = ledScanlines ? "subtle" : "off";
      grid.dispatchEvent(new childWindow.Event("change", { bubbles: true }));
    }
  }, [configJson, ledScanlines]);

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

    // Keep the original 60vh canvas relative to the host browser viewport.
    // Otherwise an auto-height iframe would resize its own canvas repeatedly.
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
    const observer = new ResizeObserver(scheduleMeasure);
    observer.observe(doc.body);
    window.addEventListener("resize", updateViewport);
    doc.fonts.ready.then(scheduleMeasure);

    cleanupRef.current = () => {
      disposed = true;
      observer.disconnect();
      window.removeEventListener("resize", updateViewport);
      window.cancelAnimationFrame(pendingFrame);
      style.remove();
      if (documentRef.current === doc) documentRef.current = null;
    };
  }, [applyConfig]);

  return (
    <iframe
      ref={frameRef}
      src={ORIGINAL_TRUCK_URL}
      title={t("Interactive Mobile LED mockup", "Mockup Mobile LED interaktif") + " — " + productName}
      onLoad={handleLoad}
      allow="autoplay; fullscreen"
      loading="lazy"
      className="block w-full rounded-2xl border border-slate-700/60 bg-[#0b0f17]"
      style={{ height }}
    />
  );
}
