import { prisma } from "@/lib/db";
import {
  DEFAULT_THE_BRAIN_PILLARS,
  THE_BRAIN_PILLARS_SETTING_KEY,
  normalizeTheBrainPillars,
  type TheBrainPillarItem,
} from "@/lib/the-brain-config";

export async function getTheBrainPillars(): Promise<TheBrainPillarItem[]> {
  try {
    const setting = await prisma.setting.findUnique({
      where: { key: THE_BRAIN_PILLARS_SETTING_KEY },
      select: { value: true },
    });

    if (!setting?.value) {
      return DEFAULT_THE_BRAIN_PILLARS.map((item) => ({ ...item }));
    }

    const parsed = JSON.parse(setting.value);
    return normalizeTheBrainPillars(parsed);
  } catch {
    return DEFAULT_THE_BRAIN_PILLARS.map((item) => ({ ...item }));
  }
}
