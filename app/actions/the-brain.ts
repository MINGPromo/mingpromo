"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireDashboardUser } from "@/lib/dashboard-auth";
import {
  THE_BRAIN_PILLARS_SETTING_KEY,
  normalizeTheBrainPillars,
  type TheBrainPillarItem,
} from "@/lib/the-brain-config";

export async function saveTheBrainPillars(input: TheBrainPillarItem[]) {
  await requireDashboardUser();

  const normalized = normalizeTheBrainPillars(input);

  await prisma.setting.upsert({
    where: { key: THE_BRAIN_PILLARS_SETTING_KEY },
    update: {
      value: JSON.stringify(normalized),
      description:
        "3-channel data ecosystem cards (ROADSIDE, MOBILE, INDOOR) for The Brain solution page",
    },
    create: {
      key: THE_BRAIN_PILLARS_SETTING_KEY,
      value: JSON.stringify(normalized),
      description:
        "3-channel data ecosystem cards (ROADSIDE, MOBILE, INDOOR) for The Brain solution page",
    },
  });

  revalidatePath("/solutions/the-brain");
  revalidatePath("/id/solutions/the-brain");
  revalidatePath("/dashboard/solutions");

  return { success: true as const, pillars: normalized };
}
