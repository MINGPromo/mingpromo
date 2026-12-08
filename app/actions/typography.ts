"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireDashboardUser } from "@/lib/dashboard-auth";
import { getTypographyPresets, type TypographyPresetItem } from "@/lib/typography";

export async function fetchTypographyPresets(): Promise<TypographyPresetItem[]> {
  return getTypographyPresets();
}

export async function createTypographyPreset(input: {
  code: string;
  name: string;
  sizePx: number;
  mobileSizePx?: number | null;
  fontFamily: string;
  fontWeight: number;
  lineHeight: string;
  order?: number;
}) {
  await requireDashboardUser();

  const normalizedCode = input.code
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-");

  if (!normalizedCode || !input.name.trim()) {
    return { success: false, error: "Code dan Nama Preset wajib diisi." };
  }

  try {
    const created = await prisma.typographyPreset.create({
      data: {
        code: normalizedCode,
        name: input.name.trim(),
        sizePx: Math.max(8, Math.min(200, Number(input.sizePx) || 16)),
        mobileSizePx:
          input.mobileSizePx && Number(input.mobileSizePx) > 0
            ? Math.max(8, Math.min(160, Number(input.mobileSizePx)))
            : null,
        fontFamily: input.fontFamily || "sans",
        fontWeight: Number(input.fontWeight) || 400,
        lineHeight: input.lineHeight.trim() || "1.4",
        order: Number.isFinite(input.order) ? Number(input.order) : 0,
      },
    });

    revalidatePath("/", "layout");
    revalidatePath("/dashboard/typography");
    return { success: true, data: created };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Gagal membuat preset.";
    return { success: false, error: message };
  }
}

export async function updateTypographyPreset(
  id: string,
  input: {
    code?: string;
    name: string;
    sizePx: number;
    mobileSizePx?: number | null;
    fontFamily: string;
    fontWeight: number;
    lineHeight: string;
    order?: number;
  }
) {
  await requireDashboardUser();

  if (!input.name.trim()) {
    return { success: false, error: "Nama Preset wajib diisi." };
  }

  try {
    const updated = await prisma.typographyPreset.update({
      where: { id },
      data: {
        ...(input.code
          ? {
              code: input.code
                .trim()
                .toLowerCase()
                .replace(/[^a-z0-9_-]+/g, "-"),
            }
          : {}),
        name: input.name.trim(),
        sizePx: Math.max(8, Math.min(200, Number(input.sizePx) || 16)),
        mobileSizePx:
          input.mobileSizePx && Number(input.mobileSizePx) > 0
            ? Math.max(8, Math.min(160, Number(input.mobileSizePx)))
            : null,
        fontFamily: input.fontFamily || "sans",
        fontWeight: Number(input.fontWeight) || 400,
        lineHeight: input.lineHeight.trim() || "1.4",
        ...(input.order !== undefined ? { order: Number(input.order) } : {}),
      },
    });

    revalidatePath("/", "layout");
    revalidatePath("/dashboard/typography");
    return { success: true, data: updated };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Gagal memperbarui preset.";
    return { success: false, error: message };
  }
}

export async function deleteTypographyPreset(id: string) {
  await requireDashboardUser();

  try {
    await prisma.typographyPreset.delete({ where: { id } });
    revalidatePath("/", "layout");
    revalidatePath("/dashboard/typography");
    return { success: true };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Gagal menghapus preset.";
    return { success: false, error: message };
  }
}
