import { prisma } from "@/lib/db";
import { defaultMockupPresets, type MockupPresetItem } from "@/lib/mockup-defaults";

export { type MockupPresetItem };

export async function getMockupPresets(onlyActive = false): Promise<MockupPresetItem[]> {
  try {
    const count = await prisma.mockupPreset.count();
    if (count === 0) {
      for (const preset of defaultMockupPresets) {
        await prisma.mockupPreset.upsert({
          where: { slug: preset.slug },
          update: {},
          create: preset,
        });
      }
    }

    return await prisma.mockupPreset.findMany({
      where: onlyActive ? { isActive: true } : undefined,
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    });
  } catch (error) {
    console.error("Failed to load MockupPreset:", error);
    return defaultMockupPresets.map((item) => ({
      id: item.slug,
      ...item,
    }));
  }
}
