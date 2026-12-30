"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireDashboardUser } from "@/lib/dashboard-auth";
import { getMockupPresets, type MockupPresetItem } from "@/lib/mockups";

export async function fetchMockupPresets(): Promise<MockupPresetItem[]> {
  return getMockupPresets(false);
}

function normalizeEngineType(raw: string): "3d_truck" | "3d_showcase" | "3d_adsman" | "2d_perspective" {
  if (raw === "3d_truck" || raw === "3d_showcase" || raw === "3d_adsman") return raw;
  return "2d_perspective";
}

function normalizeSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function createMockupPreset(input: {
  name: string;
  slug: string;
  engineType: string;
  backgroundImageUrl?: string | null;
  cornersJson?: string | null;
  ledScanlines?: boolean;
  configJson?: string | null;
  isActive?: boolean;
  order?: number;
}) {
  await requireDashboardUser();

  const slug = normalizeSlug(input.slug || input.name);
  if (!input.name.trim() || !slug) {
    return { success: false as const, error: "Nama dan Slug wajib diisi." };
  }

  try {
    const created = await prisma.mockupPreset.create({
      data: {
        name: input.name.trim(),
        slug,
        engineType: normalizeEngineType(input.engineType),
        backgroundImageUrl: input.backgroundImageUrl?.trim() || null,
        cornersJson: input.cornersJson?.trim() || null,
        ledScanlines: Boolean(input.ledScanlines),
        configJson: input.configJson?.trim() || null,
        isActive: input.isActive !== false,
        order: Number.isFinite(input.order) ? Number(input.order) : 0,
      },
    });

    revalidatePath("/dashboard/mockups");
    revalidatePath("/dashboard/solutions");
    revalidatePath("/solutions", "layout");
    return { success: true as const, data: created };
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "Gagal membuat template mockup.",
    };
  }
}

export async function updateMockupPreset(
  id: string,
  input: {
    name: string;
    slug: string;
    engineType: string;
    backgroundImageUrl?: string | null;
    cornersJson?: string | null;
    ledScanlines?: boolean;
    configJson?: string | null;
    isActive?: boolean;
    order?: number;
  }
) {
  await requireDashboardUser();

  const slug = normalizeSlug(input.slug || input.name);
  if (!input.name.trim() || !slug) {
    return { success: false as const, error: "Nama dan Slug wajib diisi." };
  }

  try {
    const updated = await prisma.mockupPreset.update({
      where: { id },
      data: {
        name: input.name.trim(),
        slug,
        engineType: normalizeEngineType(input.engineType),
        backgroundImageUrl: input.backgroundImageUrl?.trim() || null,
        cornersJson: input.cornersJson?.trim() || null,
        ledScanlines: Boolean(input.ledScanlines),
        configJson: input.configJson?.trim() || null,
        isActive: input.isActive !== false,
        ...(input.order !== undefined ? { order: Number(input.order) } : {}),
      },
    });

    revalidatePath("/dashboard/mockups");
    revalidatePath("/dashboard/solutions");
    revalidatePath("/solutions", "layout");
    return { success: true as const, data: updated };
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "Gagal memperbarui template mockup.",
    };
  }
}

export async function deleteMockupPreset(id: string) {
  await requireDashboardUser();

  try {
    await prisma.mockupPreset.delete({ where: { id } });
    revalidatePath("/dashboard/mockups");
    revalidatePath("/dashboard/solutions");
    revalidatePath("/solutions", "layout");
    return { success: true as const };
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "Gagal menghapus template mockup.",
    };
  }
}
