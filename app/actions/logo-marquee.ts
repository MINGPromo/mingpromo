"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireDashboardUser } from "@/lib/dashboard-auth";
import {
  LOGO_MARQUEE_SPEED_SETTING_KEY,
  normalizeLogoMarqueeSpeed,
  type LogoMarqueeSpeedConfig,
} from "@/lib/logo-marquee-config";

export async function saveLogoMarqueeSpeed(input: LogoMarqueeSpeedConfig) {
  await requireDashboardUser();

  const normalized = normalizeLogoMarqueeSpeed(input);

  await prisma.setting.upsert({
    where: { key: LOGO_MARQUEE_SPEED_SETTING_KEY },
    update: {
      value: JSON.stringify(normalized),
      description:
        "Logo marquee scroll speed (px/s) for Landing Page and Our Client page",
    },
    create: {
      key: LOGO_MARQUEE_SPEED_SETTING_KEY,
      value: JSON.stringify(normalized),
      description:
        "Logo marquee scroll speed (px/s) for Landing Page and Our Client page",
    },
  });

  revalidatePath("/");
  revalidatePath("/id");
  revalidatePath("/our-client");
  revalidatePath("/id/our-client");
  revalidatePath("/dashboard/clients");

  return { success: true as const, config: normalized };
}
