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
    configJson: JSON.stringify({ defaultCabColor: "#111827", defaultSpeed: 35 }),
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

export function parseMockupCorners(cornersJson?: string | null): MockupCornerPoint[] {
  if (!cornersJson) return DEFAULT_2D_CORNERS;
  try {
    const parsed = JSON.parse(cornersJson);
    if (Array.isArray(parsed) && parsed.length === 4) {
      return parsed.map((pt, idx) => ({
        x: typeof pt?.x === "number" ? pt.x : DEFAULT_2D_CORNERS[idx].x,
        y: typeof pt?.y === "number" ? pt.y : DEFAULT_2D_CORNERS[idx].y,
      }));
    }
  } catch {
    // fallback
  }
  return DEFAULT_2D_CORNERS;
}
