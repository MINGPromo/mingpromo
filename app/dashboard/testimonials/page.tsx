import { prisma } from "@/lib/db";
import { TestimonialManager } from "@/components/dashboard/testimonial-manager";

export const dynamic = 'force-dynamic';

export default async function TestimonialsPage() {
    const [testimonials, clients] = await Promise.all([
        prisma.testimonial.findMany({
            orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
            include: {
                client: { select: { id: true, name: true, logoUrl: true } },
            },
        }),
        prisma.client.findMany({
            orderBy: [{ order: 'asc' }, { name: 'asc' }],
            select: { id: true, name: true, logoUrl: true },
        }),
    ]);

    return <TestimonialManager initialTestimonials={testimonials} clients={clients} />;
}
