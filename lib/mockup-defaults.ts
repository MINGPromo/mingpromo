export interface MockupCornerPoint {
  x: number;
  y: number;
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
    name: "2D Roadside Billboard",
    slug: "2d-roadside-billboard",
    engineType: "2d_perspective",
    backgroundImageUrl: "/assets/mockups/billboard.jpg",
    cornersJson: JSON.stringify(DEFAULT_2D_CORNERS),
    ledScanlines: false,
    configJson: null,
    isActive: true,
    order: 1,
  },
];

function normalizeFourCorners(raw: unknown): MockupCornerPoint[] | null {
  if (!Array.isArray(raw) || raw.length !== 4) return null;
  if (typeof raw[0]?.x !== "number" && typeof raw[0]?.y !== "number") return null;
  return raw.map((pt, idx) => ({
    x: typeof pt?.x === "number" ? pt.x : DEFAULT_2D_CORNERS[idx].x,
    y: typeof pt?.y === "number" ? pt.y : DEFAULT_2D_CORNERS[idx].y,
  }));
}

export function parseMockupScreens(cornersJson?: string | null): MockupCornerPoint[][] {
  if (!cornersJson) return [DEFAULT_2D_CORNERS];
  try {
    const parsed = JSON.parse(cornersJson);
    const single = normalizeFourCorners(parsed);
    if (single) return [single];

    if (Array.isArray(parsed)) {
      const screens = parsed
        .map((item) => normalizeFourCorners(item))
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
