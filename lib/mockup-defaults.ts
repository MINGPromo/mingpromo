export interface MockupCornerPoint {
  x: number;
  y: number;
}

const VIDEO_URL_RE = /\.(mp4|webm|mov)$/i;

export function isMockupVideoUrl(url?: string | null): boolean {
  if (!url) return false;
  const clean = url.split(/[?#]/)[0]?.trim() ?? "";
  return VIDEO_URL_RE.test(clean);
}

export interface MockupPresetItem {
  id: string;
  name: string;
  slug: string;
  engineType: string;
  backgroundImageUrl: string | null;
  cornersJson: string | null;
  ledScanlines: boolean;
  configJson: string | null;
  isActive: boolean;
  order: number;
}

export const DEFAULT_2D_CORNERS: MockupCornerPoint[] = [
  { x: 18, y: 12 },
  { x: 82, y: 15 },
  { x: 82, y: 58 },
  { x: 18, y: 56 },
];

export const defaultMockupPresets: Array<Omit<MockupPresetItem, "id">> = [
  {
    name: "3D Mobile LED Truck (Interactive)",
    slug: "3d-mobile-led-truck",
    engineType: "3d_truck",
    backgroundImageUrl: null,
    cornersJson: null,
    ledScanlines: true,
    configJson: JSON.stringify({ defaultCabColor: "#111827", defaultSpeed: 20 }),
    isActive: true,
    order: 0,
  },
  {
    name: "3D Mobile Showcase Truck (Interactive)",
    slug: "3d-mobile-showcase",
    engineType: "3d_showcase",
    backgroundImageUrl: null,
    cornersJson: null,
    ledScanlines: false,
    configJson: JSON.stringify({ defaultCabColor: "#f8fafc", defaultSpeed: 20 }),
    isActive: true,
    order: 1,
  },
  {
    name: "3D Adsman RPG Character (Interactive)",
    slug: "3d-adsman-rpg",
    engineType: "3d_adsman",
    backgroundImageUrl: null,
    cornersJson: null,
    ledScanlines: true,
    configJson: JSON.stringify({ defaultClass: "street", defaultCabColor: "#00b2be", defaultSpeed: 18 }),
    isActive: true,
    order: 2,
  },
  {
    name: "2D Roadside Billboard",
    slug: "2d-roadside-billboard",
    engineType: "2d_perspective",
    backgroundImageUrl: "/assets/mockups/billboard.jpg",
    cornersJson: JSON.stringify(DEFAULT_2D_CORNERS),
    ledScanlines: false,
    configJson: null,
    isActive: true,
    order: 3,
  },
];

function normalizeScreenPoints(raw: unknown): MockupCornerPoint[] | null {
  if (!Array.isArray(raw) || raw.length < 4 || raw.length % 2 !== 0) return null;
  const first = raw[0] as { x?: unknown; y?: unknown } | null;
  if (!first || typeof first !== "object" || (typeof first.x !== "number" && typeof first.y !== "number")) {
    return null;
  }
  return raw.map((pt, idx) => {
    const p = pt as { x?: unknown; y?: unknown } | null;
    const fallback = DEFAULT_2D_CORNERS[idx % 4];
    return {
      x: typeof p?.x === "number" ? p.x : fallback.x,
      y: typeof p?.y === "number" ? p.y : fallback.y,
    };
  });
}

export function parseMockupScreens(cornersJson?: string | null): MockupCornerPoint[][] {
  if (!cornersJson) return [DEFAULT_2D_CORNERS];
  try {
    const parsed = JSON.parse(cornersJson);
    const single = normalizeScreenPoints(parsed);
    if (single) return [single];

    if (Array.isArray(parsed)) {
      const screens = parsed
        .map((item) => normalizeScreenPoints(item))
        .filter((item): item is MockupCornerPoint[] => item !== null);
      if (screens.length > 0) return screens;
    }
  } catch {
    // fallback
  }
  return [DEFAULT_2D_CORNERS];
}

export function parseMockupCorners(cornersJson?: string | null): MockupCornerPoint[] {
  return parseMockupScreens(cornersJson)[0];
}

export interface CurveSample {
  x: number;
  y: number;
  t: number; // normalized arc-length [0..1]
}

function catmullRom1D(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  );
}

/**
 * Samples a Catmull-Rom spline passing through `points` and parameterizes it by cumulative arc-length.
 */
export function sampleCatmullRomCurve(points: MockupCornerPoint[], subdivisionsPerSeg = 16): CurveSample[] {
  if (points.length < 2) {
    return points.map((p) => ({ x: p.x, y: p.y, t: 0 }));
  }

  const raw: { x: number; y: number }[] = [];
  const n = points.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(n - 1, i + 2)];
    const steps = i === n - 2 ? subdivisionsPerSeg : subdivisionsPerSeg;
    for (let s = 0; s < steps; s++) {
      const u = s / steps;
      raw.push({
        x: catmullRom1D(p0.x, p1.x, p2.x, p3.x, u),
        y: catmullRom1D(p0.y, p1.y, p2.y, p3.y, u),
      });
    }
  }
  raw.push({ x: points[n - 1].x, y: points[n - 1].y });

  const cumLen = [0];
  for (let i = 1; i < raw.length; i++) {
    const d = Math.hypot(raw[i].x - raw[i - 1].x, raw[i].y - raw[i - 1].y);
    cumLen.push(cumLen[i - 1] + d);
  }
  const totalLen = cumLen[cumLen.length - 1] || 1;
  return raw.map((pt, idx) => ({
    x: pt.x,
    y: pt.y,
    t: cumLen[idx] / totalLen,
  }));
}

export function evalCurveAtU(samples: CurveSample[], u: number): MockupCornerPoint {
  if (samples.length === 0) return { x: 0, y: 0 };
  if (u <= 0) return { x: samples[0].x, y: samples[0].y };
  if (u >= 1) return { x: samples[samples.length - 1].x, y: samples[samples.length - 1].y };

  let lo = 0;
  let hi = samples.length - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (samples[mid].t <= u) lo = mid;
    else hi = mid;
  }
  const a = samples[lo];
  const b = samples[hi];
  const span = b.t - a.t;
  const f = span > 1e-6 ? (u - a.t) / span : 0;
  return {
    x: a.x + (b.x - a.x) * f,
    y: a.y + (b.y - a.y) * f,
  };
}

export function buildCurvedScreenSvgPath(screen: MockupCornerPoint[]): string {
  const half = screen.length / 2;
  const topPts = screen.slice(0, half);
  const botPts = screen.slice(half).reverse();
  const topSamples = sampleCatmullRomCurve(topPts, 14);
  const botSamples = sampleCatmullRomCurve(botPts, 14);
  const topCmds = topSamples.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`);
  const botCmds = [...botSamples].reverse().map((p) => `L ${p.x.toFixed(2)} ${p.y.toFixed(2)}`);
  return `${topCmds.join(" ")} ${botCmds.join(" ")} Z`;
}
