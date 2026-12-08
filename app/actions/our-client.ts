"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireDashboardUser } from "@/lib/dashboard-auth";
import {
  ourClientPageDefaults,
  type OurClientPageConfigInput,
} from "@/lib/our-client-defaults";

export async function getOurClientPageConfig(): Promise<OurClientPageConfigInput> {
  const row = await prisma.ourClientPageConfig.findUnique({ where: { id: "default" } });
  if (!row) return ourClientPageDefaults;
  return JSON.parse(JSON.stringify(row)) as OurClientPageConfigInput;
}

export async function updateOurClientPageConfig(input: OurClientPageConfigInput) {
  await requireDashboardUser();

  const data = {
    heroTitleEn: input.heroTitleEn.trim() || "OUR CLIENT.",
    heroTitleId: input.heroTitleId.trim() || "KLIEN KAMI.",
    heroDescriptionEn: input.heroDescriptionEn.trim(),
    heroDescriptionId: input.heroDescriptionId.trim(),
    heroImage: input.heroImage.trim() || "/assets/media/eco-the-roadside.webp",
    clientsPillEn: input.clientsPillEn.trim() || "Our Clients",
    clientsPillId: input.clientsPillId.trim() || "Klien Kami",
    clientsDescEn: input.clientsDescEn.trim(),
    clientsDescId: input.clientsDescId.trim(),
    seoTitleEn: input.seoTitleEn.trim(),
    seoTitleId: input.seoTitleId.trim(),
    seoDescriptionEn: input.seoDescriptionEn.trim(),
    seoDescriptionId: input.seoDescriptionId.trim(),
  };

  await prisma.ourClientPageConfig.upsert({
    where: { id: "default" },
    update: data,
    create: { id: "default", ...data },
  });

  revalidatePath("/our-client");
  revalidatePath("/dashboard/our-client");
  return { success: true as const };
}
