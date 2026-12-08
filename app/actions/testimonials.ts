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

export async function createTestimonial(formData: FormData) {
    await requireDashboardUser();
    const quoteEn = ((formData.get("quoteEn") as string) || (formData.get("quote") as string) || "").trim();
    const quoteId = ((formData.get("quoteId") as string) || "").trim();
    const author = ((formData.get("author") as string) || "").trim();
    const role = ((formData.get("role") as string) || "").trim();
    const clientId = ((formData.get("clientId") as string) || "").trim() || null;
    let company = ((formData.get("company") as string) || "").trim();
    const avatarUrl = ((formData.get("avatarUrl") as string) || "").trim() || null;
    const rating = Math.min(5, Math.max(1, parseIntSafe(formData.get("rating"), 5)));
    const order = parseIntSafe(formData.get("order"), 0);
    const isActive = parseBool(formData.get("isActive"), true);
    const showOnLanding = parseBool(formData.get("showOnLanding"), true);

    if (clientId && !company) {
        const client = await prisma.client.findUnique({ where: { id: clientId }, select: { name: true } });
        if (client) company = client.name;
    }

    await prisma.testimonial.create({
        data: {
            quote: quoteEn,
            quoteEn,
            quoteId,
            author,
            role,
            company,
            avatarUrl,
            rating,
            clientId,
            isActive,
            showOnLanding,
            order,
        },
    });

    revalidatePath("/dashboard/testimonials");
    revalidatePath("/dashboard/clients");
    revalidatePath("/");
}

export async function updateTestimonial(id: string, formData: FormData) {
    await requireDashboardUser();
    const quoteEn = ((formData.get("quoteEn") as string) || (formData.get("quote") as string) || "").trim();
    const quoteId = ((formData.get("quoteId") as string) || "").trim();
    const author = ((formData.get("author") as string) || "").trim();
    const role = ((formData.get("role") as string) || "").trim();
    const clientId = ((formData.get("clientId") as string) || "").trim() || null;
    let company = ((formData.get("company") as string) || "").trim();
    const avatarUrl = ((formData.get("avatarUrl") as string) || "").trim() || null;
    const rating = Math.min(5, Math.max(1, parseIntSafe(formData.get("rating"), 5)));
    const order = parseIntSafe(formData.get("order"), 0);
    const isActive = parseBool(formData.get("isActive"), true);
    const showOnLanding = parseBool(formData.get("showOnLanding"), true);

    if (clientId && !company) {
        const client = await prisma.client.findUnique({ where: { id: clientId }, select: { name: true } });
        if (client) company = client.name;
    }

    await prisma.testimonial.update({
        where: { id },
        data: {
            quote: quoteEn,
            quoteEn,
            quoteId,
            author,
            role,
            company,
            avatarUrl,
            rating,
            clientId,
            isActive,
            showOnLanding,
            order,
        },
    });

    revalidatePath("/dashboard/testimonials");
    revalidatePath("/dashboard/clients");
    revalidatePath("/");
}

export async function deleteTestimonial(id: string) {
    await requireDashboardUser();
    await prisma.testimonial.delete({
        where: { id },
    });

    revalidatePath("/dashboard/testimonials");
    revalidatePath("/dashboard/clients");
    revalidatePath("/");
}
