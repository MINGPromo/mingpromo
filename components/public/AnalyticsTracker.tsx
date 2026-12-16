"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/components/public/LanguageContext";
import { trackAnalyticsEvent } from "@/lib/analytics-client";

export function AnalyticsTracker() {
  const pathname = usePathname();
  const { locale } = useLanguage();
  const lastTrackedRef = useRef<string>("");

  // 1. Auto Pageview Tracking on route change
  useEffect(() => {
    if (!pathname) return;
    const key = `${pathname}:${locale}`;
    if (lastTrackedRef.current === key) return;
    lastTrackedRef.current = key;
    trackAnalyticsEvent({
      eventType: "pageview",
      path: pathname,
      locale: locale === "id" ? "id" : "en",
    });
  }, [pathname, locale]);

  // 2. Delegated CTA Click Tracking (WhatsApp / Contact links)
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest?.("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href") || "";
      const isWa = /wa\.me|whatsapp\.com/i.test(href);
      const isContact = href === "/contact" || href.startsWith("/contact?") || href.startsWith("/contact#");
      if (!isWa && !isContact) return;

      trackAnalyticsEvent({
        eventType: "cta_click",
        path: window.location.pathname,
        entitySlug: isWa ? "whatsapp" : "contact",
        locale: locale === "id" ? "id" : "en",
        metadata: {
          channel: isWa ? "whatsapp" : "contact_page",
          href: href.slice(0, 160),
          label: (anchor.textContent || "").trim().slice(0, 60),
        },
      });
    };

    document.addEventListener("click", onClick, { capture: true, passive: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, [locale]);

  // 3. Listen for Mockup 3D iframe events (preset change / upload / download)
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const data = event.data;
      if (!data || typeof data !== "object" || data.source !== "ming-mockup-3d") return;
      if (data.eventType === "mockup_interact" || data.eventType === "mockup_download") {
        trackAnalyticsEvent({
          eventType: data.eventType,
          path: window.location.pathname,
          entitySlug: typeof data.engine === "string" ? data.engine : "3d_mockup",
          locale: locale === "id" ? "id" : "en",
          metadata: {
            engine: data.engine,
            preset: data.preset,
            action: data.action,
          },
        });
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [locale]);

  return null;
}
