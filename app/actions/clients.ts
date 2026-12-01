"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { requireDashboardUser } from "@/lib/dashboard-auth";

function parseBool(value: FormDataEntryValue | null, fallback = true) {
    if (value === null) return fallback;
    return value === "true" || value === "on" || value === "1";
}

function parseIntSafe(value: FormDataEntryValue | null, fallback = 0) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? Math.trunc(parsed) : fallback;
}

export async function createClient(formData: FormData) {
    await requireDashboardUser();
    const name = ((formData.get("name") as string) || "").trim();
    const industry = ((formData.get("industry") as string) || "").trim() || null;
    const logoUrl = ((formData.get("logoUrl") as string) || "").trim();
    const order = parseIntSafe(formData.get("order"), 0);
    const isActive = parseBool(formData.get("isActive"), true);
    const showOnLanding = parseBool(formData.get("showOnLanding"), true);

    await prisma.client.create({
        data: {
            name,
            industry,
            logoUrl,
            order,
            isActive,
            showOnLanding,
        },
    });

    revalidatePath("/dashboard/clients");
    revalidatePath("/dashboard/testimonials");
    revalidatePath("/");
}

export async function updateClient(id: string, formData: FormData) {
    await requireDashboardUser();
    const name = ((formData.get("name") as string) || "").trim();
    const industry = ((formData.get("industry") as string) || "").trim() || null;
    const logoUrl = ((formData.get("logoUrl") as string) || "").trim();
    const order = parseIntSafe(formData.get("order"), 0);
    const isActive = parseBool(formData.get("isActive"), true);
    const showOnLanding = parseBool(formData.get("showOnLanding"), true);

    await prisma.client.update({
        where: { id },
        data: {
            name,
            industry,
            logoUrl,
            order,
            isActive,
            showOnLanding,
        },
    });

    revalidatePath("/dashboard/clients");
    revalidatePath("/dashboard/testimonials");
    revalidatePath("/");
}

export async function deleteClient(id: string) {
    await requireDashboardUser();
    await prisma.client.delete({
        where: { id },
    });

    revalidatePath("/dashboard/clients");
    revalidatePath("/dashboard/testimonials");
    revalidatePath("/");
}
