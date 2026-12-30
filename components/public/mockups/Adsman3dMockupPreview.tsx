"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { trackAnalyticsEvent } from "@/lib/analytics-client";

type Translate = (en: string, id: string) => string;

interface Adsman3dMockupPreviewProps {
  configJson?: string | null;
  ledScanlines?: boolean;
  productName: string;
  t: Translate;
}

interface AdsmanFrameWindow extends Window {
  MING_ADSMAN_API?: {
    setLocale?: (lang: "en" | "id") => void;
    applyCmsConfig?: (cfg: {
      defaultClass?: string;
      defaultCabColor?: string;
      defaultSpeed?: number;
      ledScanlines?: boolean;
    }) => void;
  };
}

const ADSMAN_3D_URL = "/assets/mockups/moled/adsman-3d.html?v=15";

export function Adsman3dMockupPreview({
  configJson,
  ledScanlines = true,
  productName,
  t,
}: Adsman3dMockupPreviewProps) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const documentRef = useRef<Document | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);
  const [height, setHeight] = useState(960);

  const locale: "en" | "id" = t("en", "id") === "id" ? "id" : "en";

  const applyConfig = useCallback(
    (doc: Document) => {
      const childWindow = doc.defaultView as AdsmanFrameWindow | null;
      const api = childWindow?.MING_ADSMAN_API;
      if (!api) return;

      api.setLocale?.(locale);

      let parsed: Record<string, unknown> = {};
      try {
        const raw: unknown = configJson ? JSON.parse(configJson) : {};
        if (raw && typeof raw === "object" && !Array.isArray(raw)) {
          parsed = raw as Record<string, unknown>;
        }
      } catch {
        // Invalid/empty CMS config keeps default values
      }

      api.applyCmsConfig?.({
        defaultClass: typeof parsed.defaultClass === "string" ? parsed.defaultClass : undefined,
        defaultCabColor: typeof parsed.defaultCabColor === "string" ? parsed.defaultCabColor : undefined,
        defaultSpeed: typeof parsed.defaultSpeed === "number" ? parsed.defaultSpeed : undefined,
        ledScanlines,
      });
    },
    [configJson, ledScanlines, locale]
  );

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
      "@media (min-width: 769px) { .viewport-wrapper { height: clamp(440px, calc(var(--ming-host-viewport-height) * .62), 660px); } }",
    ].join("\n");
    doc.head.appendChild(style);

    let pendingFrame = 0;
    let disposed = false;
    const measure = () => {
      pendingFrame = 0;
      if (disposed || !doc.body) return;
      const nextHeight = Math.max(460, Math.ceil(doc.body.getBoundingClientRect().height));
      setHeight((current) => (Math.abs(current - nextHeight) > 1 ? nextHeight : current));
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
      metadata: { engine: "3d_adsman", productName },
    });

    const rosterButtons = Array.from(doc.querySelectorAll<HTMLButtonElement>(".roster-card"));
    const onRosterClick = (e: Event) => {
      const btn = e.currentTarget as HTMLButtonElement | null;
      trackAnalyticsEvent({
        eventType: "mockup_interact",
        entitySlug: productName,
        metadata: {
          engine: "3d_adsman",
          action: "class_select",
          characterClass: btn?.dataset.class || "street",
        },
      });
    };
    rosterButtons.forEach((btn) => btn.addEventListener("click", onRosterClick));

    const formationButtons = Array.from(doc.querySelectorAll<HTMLButtonElement>(".formation-btn"));
    const onFormationClick = (e: Event) => {
      const btn = e.currentTarget as HTMLButtonElement | null;
      trackAnalyticsEvent({
        eventType: "mockup_interact",
        entitySlug: productName,
        metadata: {
          engine: "3d_adsman",
          action: "squad_change",
          squadCount: btn?.dataset.squad || "1",
        },
      });
    };
    formationButtons.forEach((btn) => btn.addEventListener("click", onFormationClick));

    const downloadBtns = [
      doc.querySelector<HTMLButtonElement>("#btnDownloadSnapshot"),
      doc.querySelector<HTMLButtonElement>("#btnExportPng"),
    ].filter((b): b is HTMLButtonElement => Boolean(b));
    const onDownloadClick = () => {
      const activeClass = doc.querySelector<HTMLInputElement>("#selectClass")?.value || "street";
      trackAnalyticsEvent({
        eventType: "mockup_download",
        entitySlug: productName,
        metadata: { engine: "3d_adsman", characterClass: activeClass },
      });
    };
    downloadBtns.forEach((btn) => btn.addEventListener("click", onDownloadClick));

    const observer = new ResizeObserver(scheduleMeasure);
    observer.observe(doc.body);
    window.addEventListener("resize", updateViewport);
    doc.fonts.ready.then(scheduleMeasure);

    cleanupRef.current = () => {
      disposed = true;
      rosterButtons.forEach((btn) => btn.removeEventListener("click", onRosterClick));
      formationButtons.forEach((btn) => btn.removeEventListener("click", onFormationClick));
      downloadBtns.forEach((btn) => btn.removeEventListener("click", onDownloadClick));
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
      src={ADSMAN_3D_URL}
      title={t("Interactive 3D Adsman RPG Character mockup", "Mockup 3D Adsman RPG interaktif") + " — " + productName}
      onLoad={handleLoad}
      allow="autoplay; fullscreen"
      loading="lazy"
      className="block w-full rounded-2xl border border-slate-700/60 bg-[#070b14]"
      style={{ height }}
    />
  );
}
