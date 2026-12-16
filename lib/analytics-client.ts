"use client";

export type AnalyticsEventType =
  | "pageview"
  | "mockup_view"
  | "mockup_interact"
  | "mockup_download"
  | "quiz_complete"
  | "cta_click"
  | "lead_submit";

export interface TrackEventInput {
  eventType: AnalyticsEventType;
  path?: string;
  entitySlug?: string;
  locale?: "en" | "id";
  metadata?: Record<string, unknown>;
}

const SESSION_KEY = "ming_analytics_sid";
const UTM_KEY = "ming_analytics_utm";

function getOrCreateSessionId(): string {
  try {
    let sid = sessionStorage.getItem(SESSION_KEY);
    if (!sid) {
      sid =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
      sessionStorage.setItem(SESSION_KEY, sid);
    }
    return sid;
  } catch {
    return `s_${Date.now().toString(36)}`;
  }
}

function getStoredUtm(): {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
} {
  try {
    const params = new URLSearchParams(window.location.search);
    const utmSource = params.get("utm_source") || undefined;
    const utmMedium = params.get("utm_medium") || undefined;
    const utmCampaign = params.get("utm_campaign") || undefined;

    if (utmSource || utmMedium || utmCampaign) {
      const fresh = { utmSource, utmMedium, utmCampaign };
      sessionStorage.setItem(UTM_KEY, JSON.stringify(fresh));
      return fresh;
    }

    const raw = sessionStorage.getItem(UTM_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage errors
  }
  return {};
}

function detectDeviceType(): "desktop" | "mobile" | "tablet" {
  if (typeof navigator === "undefined") return "desktop";
  const ua = navigator.userAgent.toLowerCase();
  if (/ipad|tablet|playbook|silk|(android(?!.*mobi))/i.test(ua)) return "tablet";
  if (/mobile|iphone|ipod|android|blackberry|iemobile|opera mini/i.test(ua)) return "mobile";
  return "desktop";
}

function detectBrowser(): string {
  if (typeof navigator === "undefined") return "Other";
  const ua = navigator.userAgent;
  if (/Edg\//i.test(ua)) return "Edge";
  if (/OPR\/|Opera/i.test(ua)) return "Opera";
  if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) return "Chrome";
  if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) return "Safari";
  if (/Firefox\//i.test(ua)) return "Firefox";
  return "Other";
}

function deriveEntitySlug(pathname: string): string | undefined {
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length === 0) return "home";
  if (parts[0] === "solutions" && parts[1]) return parts[2] ? `${parts[1]}/${parts[2]}` : parts[1];
  if (parts[0] === "blog" && parts[1]) return parts[1];
  if (parts[0] === "case-studies" && parts[1]) return parts[1];
  return parts[0];
}

export function trackAnalyticsEvent(input: TrackEventInput): void {
  if (typeof window === "undefined") return;
  const pathname = input.path || window.location.pathname || "/";
  if (pathname.startsWith("/dashboard") || pathname.startsWith("/login") || pathname.startsWith("/api")) {
    return;
  }

  const utm = getStoredUtm();
  const payload = {
    eventType: input.eventType,
    path: pathname,
    entitySlug: input.entitySlug || deriveEntitySlug(pathname),
    referrer: document.referrer || undefined,
    utmSource: utm.utmSource,
    utmMedium: utm.utmMedium,
    utmCampaign: utm.utmCampaign,
    deviceType: detectDeviceType(),
    browser: detectBrowser(),
    locale: input.locale || (document.documentElement.lang === "id" ? "id" : "en"),
    sessionId: getOrCreateSessionId(),
    metadata: input.metadata,
  };

  try {
    const body = JSON.stringify(payload);
    if (typeof navigator.sendBeacon === "function") {
      const blob = new Blob([body], { type: "application/json" });
      if (navigator.sendBeacon("/api/analytics/track", blob)) return;
    }
    fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // silent fail — analytics must never break UX
  }
}
