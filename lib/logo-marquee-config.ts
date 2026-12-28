export const LOGO_MARQUEE_SPEED_SETTING_KEY = "logo_marquee_speed";

export interface LogoMarqueeSpeedConfig {
  /** Kecepatan marquee logo di Landing Page dalam pixel/detik (lebih besar = lebih cepat). */
  landingSpeedPxPerSec: number;
  /** Kecepatan marquee logo di halaman Our Client dalam pixel/detik (lebih besar = lebih cepat). */
  ourClientSpeedPxPerSec: number;
}

export const MARQUEE_SPEED_MIN = 25;
export const MARQUEE_SPEED_MAX = 400;

export const DEFAULT_LOGO_MARQUEE_SPEED: LogoMarqueeSpeedConfig = {
  landingSpeedPxPerSec: 110,
  ourClientSpeedPxPerSec: 95,
};

function clampSpeed(value: unknown, fallback: number): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(MARQUEE_SPEED_MAX, Math.max(MARQUEE_SPEED_MIN, Math.round(num)));
}

export function normalizeLogoMarqueeSpeed(raw: unknown): LogoMarqueeSpeedConfig {
  if (!raw || typeof raw !== "object") {
    return { ...DEFAULT_LOGO_MARQUEE_SPEED };
  }
  const obj = raw as Partial<LogoMarqueeSpeedConfig>;
  return {
    landingSpeedPxPerSec: clampSpeed(
      obj.landingSpeedPxPerSec,
      DEFAULT_LOGO_MARQUEE_SPEED.landingSpeedPxPerSec
    ),
    ourClientSpeedPxPerSec: clampSpeed(
      obj.ourClientSpeedPxPerSec,
      DEFAULT_LOGO_MARQUEE_SPEED.ourClientSpeedPxPerSec
    ),
  };
}

/**
 * Menghitung durasi animasi CSS (detik) agar kecepatan visual (px/detik) konsisten
 * berapa pun jumlah logo di dalam track.
 */
export function computeMarqueeDurationSec(
  itemCount: number,
  avgItemWidthPx: number,
  speedPxPerSec: number,
  minSec = 8
): number {
  const safeCount = Math.max(1, itemCount);
  const safeSpeed = clampSpeed(speedPxPerSec, DEFAULT_LOGO_MARQUEE_SPEED.landingSpeedPxPerSec);
  return Math.max(minSec, Math.round(((safeCount * avgItemWidthPx) / safeSpeed) * 10) / 10);
}
