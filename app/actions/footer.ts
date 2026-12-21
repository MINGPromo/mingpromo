"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireDashboardUser } from "@/lib/dashboard-auth";
import {
  FOOTER_CONFIG_SETTING_KEY,
  normalizeFooterConfig,
  type FooterConfig,
} from "@/lib/footer-config";

export async function saveFooterConfig(input: FooterConfig) {
  await requireDashboardUser();

  const normalized = normalizeFooterConfig(input);

  await Promise.all([
    prisma.setting.upsert({
      where: { key: FOOTER_CONFIG_SETTING_KEY },
      update: {
        value: JSON.stringify(normalized),
        description: "Global footer content, contact info, social links, and copyright",
      },
      create: {
        key: FOOTER_CONFIG_SETTING_KEY,
        value: JSON.stringify(normalized),
        description: "Global footer content, contact info, social links, and copyright",
      },
    }),
    prisma.setting.upsert({
      where: { key: "footer_career_url" },
      update: { value: normalized.careerUrl },
      create: {
        key: "footer_career_url",
        value: normalized.careerUrl,
        description: "Optional Career link URL shown in footer Resources",
      },
    }),
    prisma.setting.upsert({
      where: { key: "footer_sitemap_url" },
      update: { value: normalized.sitemapUrl },
      create: {
        key: "footer_sitemap_url",
        value: normalized.sitemapUrl,
        description: "Optional Sitemap link URL shown in footer Resources",
      },
    }),
  ]);

  revalidatePath("/", "layout");
  revalidatePath("/dashboard/footer");

  return { success: true, config: normalized };
}
