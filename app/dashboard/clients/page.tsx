import { prisma } from "@/lib/db";
import { ClientManager } from "@/components/dashboard/client-manager";
import { getLogoMarqueeSpeed } from "@/lib/logo-marquee-server";

export const dynamic = 'force-dynamic';

export default async function ClientsPage() {
    const [clients, marqueeSpeed] = await Promise.all([
        prisma.client.findMany({
            orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
            include: {
                _count: { select: { testimonials: true } },
            },
        }),
        getLogoMarqueeSpeed(),
    ]);

    return <ClientManager initialClients={clients} initialMarqueeSpeed={marqueeSpeed} />;
}
