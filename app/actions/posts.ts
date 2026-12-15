"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { requireDashboardUser } from "@/lib/dashboard-auth";
import { injectHeadingIdsOnSave } from "@/lib/post-content";

export async function createPost(formData: FormData) {
    await requireDashboardUser();
    const title = formData.get("title") as string;
    const slug = formData.get("slug") as string;
    const rawContent = formData.get("content") as string;
    const content = injectHeadingIdsOnSave(rawContent);
    const excerpt = formData.get("excerpt") as string;
    const coverImage = formData.get("coverImage") as string;
    const authorId = formData.get("authorId") as string;
    const solutionPageId = ((formData.get("solutionPageId") as string) || "").trim() || null;
    const rawProductId = ((formData.get("solutionProductId") as string) || "").trim() || null;
    const solutionProductId = solutionPageId ? rawProductId : null;
    const seoTitle = ((formData.get("seoTitle") as string) || "").trim() || null;
    const seoDescription = ((formData.get("seoDescription") as string) || "").trim() || null;
    const published = formData.has("published") ? formData.get("published") === "true" : true;

    await prisma.post.create({
        data: {
            title,
            slug,
            content,
            excerpt,
            coverImage,
            authorId,
            solutionPageId,
            solutionProductId,
            seoTitle,
            seoDescription,
            published,
        },
    });

    revalidatePath("/dashboard/blog");
    revalidatePath("/blog");
    revalidatePath("/solutions", "layout");
}

export async function updatePost(id: string, formData: FormData) {
    await requireDashboardUser();
    const title = formData.get("title") as string;
    const slug = formData.get("slug") as string;
    const rawContent = formData.get("content") as string;
    const content = injectHeadingIdsOnSave(rawContent);
    const excerpt = formData.get("excerpt") as string;
    const coverImage = formData.get("coverImage") as string;
    const solutionPageId = ((formData.get("solutionPageId") as string) || "").trim() || null;
    const rawProductId = ((formData.get("solutionProductId") as string) || "").trim() || null;
    const solutionProductId = solutionPageId ? rawProductId : null;
    const seoTitle = ((formData.get("seoTitle") as string) || "").trim() || null;
    const seoDescription = ((formData.get("seoDescription") as string) || "").trim() || null;
    const publishedUpdate = formData.has("published")
        ? { published: formData.get("published") === "true" }
        : {};

    await prisma.post.update({
        where: { id },
        data: {
            title,
            slug,
            content,
            excerpt,
            coverImage,
            solutionPageId,
            solutionProductId,
            seoTitle,
            seoDescription,
            ...publishedUpdate,
        },
    });

    revalidatePath("/dashboard/blog");
    revalidatePath("/blog");
    revalidatePath("/solutions", "layout");
    if (slug) revalidatePath(`/blog/${slug}`);
}

export async function deletePost(id: string) {
    await requireDashboardUser();
    await prisma.post.delete({
        where: { id },
    });

    revalidatePath("/dashboard/blog");
    revalidatePath("/blog");
    revalidatePath("/solutions", "layout");
}
