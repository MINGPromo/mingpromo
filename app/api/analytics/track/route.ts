import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

const ALLOWED_EVENTS = new Set([
  "pageview",
  "mockup_view",
  "mockup_interact",
  "mockup_download",
  "quiz_complete",
  "cta_click",
  "lead_submit",
]);

const BOT_PATTERN = /bot|crawler|spider|headless|lighthouse|pingdom|uptime|curl|wget|python-requests/i;

function classifyTrafficSource(referrer?: string, utmSource?: string): string {
  if (utmSource && utmSource.trim()) return "utm";
  if (!referrer || !referrer.trim()) return "direct";
  try {
    const host = new URL(referrer).hostname.toLowerCase();
    if (host.includes("mingpromo") || host.includes("localhost") || host === "127.0.0.1") {
      return "direct";
    }
    if (/google\.|bing\.|yahoo\.|duckduckgo\.|yandex\.|baidu\./i.test(host)) {
      return "organic";
    }
    if (/instagram\.|facebook\.|fb\.|tiktok\.|linkedin\.|twitter\.|x\.com|t\.co|youtube\.|youtu\.be|whatsapp\.|wa\.me/i.test(host)) {
      return "social";
    }
    return "referral";
  } catch {
    return "direct";
  }
}

function cleanStr(val: unknown, maxLen: number): string | null {
  if (typeof val !== "string") return null;
  const trimmed = val.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, maxLen);
}

export async function POST(request: Request) {
  try {
    const ua = request.headers.get("user-agent") || "";
    if (BOT_PATTERN.test(ua)) {
      return NextResponse.json({ ok: true, skipped: "bot" });
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const eventType = cleanStr(body.eventType, 40);
    const path = cleanStr(body.path, 300);
    const sessionId = cleanStr(body.sessionId, 80);

    if (!eventType || !ALLOWED_EVENTS.has(eventType) || !path || !sessionId) {
      return NextResponse.json({ error: "Invalid event fields" }, { status: 400 });
    }

    if (path.startsWith("/dashboard") || path.startsWith("/login") || path.startsWith("/api")) {
      return NextResponse.json({ ok: true, skipped: "internal" });
    }

    const referrer = cleanStr(body.referrer, 400);
    const utmSource = cleanStr(body.utmSource, 100);
    const utmMedium = cleanStr(body.utmMedium, 100);
    const utmCampaign = cleanStr(body.utmCampaign, 140);
    const entitySlug = cleanStr(body.entitySlug, 160);
    const deviceTypeRaw = cleanStr(body.deviceType, 20);
    const deviceType =
      deviceTypeRaw === "mobile" || deviceTypeRaw === "tablet" ? deviceTypeRaw : "desktop";
    const browser = cleanStr(body.browser, 40);
    const locale = body.locale === "id" ? "id" : "en";
    const source = classifyTrafficSource(referrer ?? undefined, utmSource ?? undefined);

    let metadata: string | null = null;
    if (body.metadata && typeof body.metadata === "object") {
      try {
        metadata = JSON.stringify(body.metadata).slice(0, 1500);
      } catch {
        metadata = null;
      }
    }

    const id = randomUUID();
    await prisma.$executeRaw`
      INSERT INTO "AnalyticsEvent" (
        "id", "eventType", "path", "entitySlug", "referrer", "source",
        "utmSource", "utmMedium", "utmCampaign", "deviceType", "browser",
        "locale", "sessionId", "metadata", "createdAt"
      ) VALUES (
        ${id}, ${eventType}, ${path}, ${entitySlug}, ${referrer}, ${source},
        ${utmSource}, ${utmMedium}, ${utmCampaign}, ${deviceType}, ${browser},
        ${locale}, ${sessionId}, ${metadata}, NOW()
      )
    `;

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Analytics track error:", error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
