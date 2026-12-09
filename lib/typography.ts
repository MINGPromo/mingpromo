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

    const existingByCode = new Map(existing.map((item) => [item.code, item]));
    let mutated = false;

    for (const preset of defaultTypographyPresets) {
      const current = existingByCode.get(preset.code);
      if (!current) {
        await prisma.typographyPreset.upsert({
          where: { code: preset.code },
          update: {},
          create: preset,
        });
        mutated = true;
      } else if (
        preset.fontFamily === "poppins" &&
        (current.fontFamily === "sans" || current.fontFamily === "display")
      ) {
        await prisma.typographyPreset.update({
          where: { id: current.id },
          data: {
            fontFamily: "poppins",
            name: current.name.includes("(Poppins)") ? current.name : preset.name,
          },
        });
        mutated = true;
      }
    }

    if (mutated) {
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
