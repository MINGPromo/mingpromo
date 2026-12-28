export const THE_BRAIN_PILLARS_SETTING_KEY = "the_brain_data_pillars";

export interface TheBrainPillarItem {
  key: "roadside" | "mobile" | "indoor";
  titleEn: string;
  titleId: string;
  subEn: string;
  subId: string;
  techEn: string;
  techId: string;
  image: string;
}

export const DEFAULT_THE_BRAIN_PILLARS: TheBrainPillarItem[] = [
  {
    key: "roadside",
    titleEn: "ROADSIDE",
    titleId: "ROADSIDE",
    subEn: "MOBILITY DATA",
    subId: "DATA MOBILITAS",
    techEn: "MAID & GEOFENCING",
    techId: "MAID & GEOFENCING",
    image: "/assets/media/eco-the-roadside.webp",
  },
  {
    key: "mobile",
    titleEn: "MOBILE",
    titleId: "MOBILE",
    subEn: "VISUAL DETECTION",
    subId: "DETEKSI VISUAL",
    techEn: "COMPUTER VISION",
    techId: "COMPUTER VISION",
    image: "/assets/media/eco-the-movement.webp",
  },
  {
    key: "indoor",
    titleEn: "INDOOR",
    titleId: "INDOOR",
    subEn: "SENSOR TECHNOLOGY",
    subId: "TEKNOLOGI SENSOR",
    techEn: "WI-FI SENSOR & DEMOGRAPHIC AI",
    techId: "SENSOR WI-FI & AI DEMOGRAFI",
    image: "/assets/media/eco-the-inside.webp",
  },
];

function cleanString(value: unknown, fallback: string): string {
  return typeof value === "string" ? value.trim() || fallback : fallback;
}

export function normalizeTheBrainPillars(raw: unknown): TheBrainPillarItem[] {
  const inputList = Array.isArray(raw) ? raw : [];

  return DEFAULT_THE_BRAIN_PILLARS.map((fallback, index) => {
    const candidate =
      inputList.find(
        (item) =>
          item &&
          typeof item === "object" &&
          (item as { key?: string }).key === fallback.key
      ) ?? inputList[index];

    if (!candidate || typeof candidate !== "object") {
      return { ...fallback };
    }

    const row = candidate as Partial<TheBrainPillarItem>;
    return {
      key: fallback.key,
      titleEn: cleanString(row.titleEn, fallback.titleEn),
      titleId: cleanString(row.titleId, fallback.titleId),
      subEn: cleanString(row.subEn, fallback.subEn),
      subId: cleanString(row.subId, fallback.subId),
      techEn: cleanString(row.techEn, fallback.techEn),
      techId: cleanString(row.techId, fallback.techId),
      image: cleanString(row.image, fallback.image),
    };
  });
}
