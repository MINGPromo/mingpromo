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
    } else {
      const seededFlag = await prisma.setting.findUnique({
        where: { key: "seeded_3d_adsman_preset" },
        select: { key: true },
      });
      if (!seededFlag) {
        const adsmanDefault = defaultMockupPresets.find((p) => p.slug === "3d-adsman-rpg");
        if (adsmanDefault) {
          await prisma.mockupPreset.upsert({
            where: { slug: adsmanDefault.slug },
            update: {},
            create: adsmanDefault,
          });
        }
        await prisma.setting.upsert({
          where: { key: "seeded_3d_adsman_preset" },
          update: { value: "true" },
          create: {
            key: "seeded_3d_adsman_preset",
            value: "true",
            description: "Marks that the built-in 3D Adsman RPG mockup preset has been seeded once",
          },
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
