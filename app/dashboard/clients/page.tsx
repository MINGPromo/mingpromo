import { prisma } from "@/lib/db";
import { ClientManager } from "@/components/dashboard/client-manager";

export const dynamic = 'force-dynamic';

export default async function ClientsPage() {
    const clients = await prisma.client.findMany({
        orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
        include: {
            _count: { select: { testimonials: true } },
        },
    });

    return <ClientManager initialClients={clients} />;
}
