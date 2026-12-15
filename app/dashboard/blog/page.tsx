import { prisma } from "@/lib/db";
import { PostManager } from "@/components/dashboard/post-manager";

export const dynamic = 'force-dynamic';

export default async function BlogPage() {
    const [posts, authors, solutions] = await Promise.all([
        prisma.post.findMany({
            orderBy: { createdAt: 'desc' },
            include: {
                author: { select: { id: true, name: true, email: true } },
                solutionPage: { select: { id: true, badgeText: true, slug: true } },
                solutionProduct: { select: { id: true, nameEn: true, nameId: true, slug: true } },
            }
        }),
        prisma.user.findMany({
            select: { id: true, name: true, email: true }
        }),
        prisma.solutionPage.findMany({
            orderBy: { order: 'asc' },
            select: {
                id: true,
                badgeText: true,
                slug: true,
                products: {
                    where: { isActive: true },
                    orderBy: { order: 'asc' },
                    select: { id: true, nameEn: true, nameId: true, slug: true },
                },
            }
        }),
    ]);

    return <PostManager initialPosts={posts} authors={authors} solutions={solutions} />;
}
