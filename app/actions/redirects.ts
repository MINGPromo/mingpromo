"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireDashboardUser } from "@/lib/dashboard-auth";
import { validateRedirectRuleInput } from "@/lib/redirects";
import { invalidateRedirectMapCache } from "@/lib/redirects-server";

export interface RedirectRuleInput {
  sourcePath: string;
  destinationPath: string;
  statusCode?: number;
  isActive?: boolean;
  note?: string;
}

export async function createRedirectRule(input: RedirectRuleInput) {
  await requireDashboardUser();

  const validation = validateRedirectRuleInput(input);
  if (!validation.ok) {
    return { success: false as const, error: validation.error };
  }

  const existing = await prisma.redirectRule.findUnique({
    where: { sourcePath: validation.sourcePath },
    select: { id: true },
  });

  if (existing) {
    return {
      success: false as const,
      error: `Redirect rule for "${validation.sourcePath}" already exists.`,
    };
  }

  const rule = await prisma.redirectRule.create({
    data: {
      sourcePath: validation.sourcePath,
      destinationPath: validation.destinationPath,
      statusCode: validation.statusCode,
      isActive: input.isActive ?? true,
      note: (input.note ?? "").trim(),
    },
  });

  invalidateRedirectMapCache();
  revalidatePath("/dashboard/redirects");

  return { success: true as const, rule };
}

export async function updateRedirectRule(id: string, input: RedirectRuleInput) {
  await requireDashboardUser();

  const validation = validateRedirectRuleInput(input);
  if (!validation.ok) {
    return { success: false as const, error: validation.error };
  }

  const conflict = await prisma.redirectRule.findFirst({
    where: {
      sourcePath: validation.sourcePath,
      NOT: { id },
    },
    select: { id: true },
  });

  if (conflict) {
    return {
      success: false as const,
      error: `Another redirect rule already uses "${validation.sourcePath}".`,
    };
  }

  const rule = await prisma.redirectRule.update({
    where: { id },
    data: {
      sourcePath: validation.sourcePath,
      destinationPath: validation.destinationPath,
      statusCode: validation.statusCode,
      isActive: input.isActive ?? true,
      note: (input.note ?? "").trim(),
    },
  });

  invalidateRedirectMapCache();
  revalidatePath("/dashboard/redirects");

  return { success: true as const, rule };
}

export async function toggleRedirectRule(id: string, isActive: boolean) {
  await requireDashboardUser();

  const rule = await prisma.redirectRule.update({
    where: { id },
    data: { isActive },
  });

  invalidateRedirectMapCache();
  revalidatePath("/dashboard/redirects");

  return { success: true as const, rule };
}

export async function deleteRedirectRule(id: string) {
  await requireDashboardUser();

  await prisma.redirectRule.delete({
    where: { id },
  });

  invalidateRedirectMapCache();
  revalidatePath("/dashboard/redirects");

  return { success: true as const };
}
