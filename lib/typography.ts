import { prisma } from "@/lib/db";
import {
  defaultTypographyPresets,
  resolveTypographyStyle,
  type TypographyPresetItem,
} from "@/lib/typography-defaults";

export { resolveTypographyStyle, type TypographyPresetItem };

export async function getTypographyPresets(): Promise<TypographyPresetItem[]> {
  try {
    const existing = await prisma.typographyPreset.findMany({
      orderBy: [{ order: "asc" }, { sizePx: "desc" }],
    });

    if (existing.length === 0) {
      for (const preset of defaultTypographyPresets) {
        await prisma.typographyPreset.upsert({
          where: { code: preset.code },
          update: {},
          create: preset,
        });
      }
      return await prisma.typographyPreset.findMany({
        orderBy: [{ order: "asc" }, { sizePx: "desc" }],
      });
    }

    return existing;
  } catch (error) {
    console.error("Failed to load TypographyPreset:", error);
    return defaultTypographyPresets.map((item) => ({
      id: item.code,
      ...item,
    }));
  }
}
