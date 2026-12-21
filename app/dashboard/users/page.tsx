import { prisma } from "@/lib/db";
import { UserManager } from "@/components/dashboard/user-manager";
import { requireDashboardUser } from "@/lib/dashboard-auth";

export const dynamic = 'force-dynamic';

export default async function UsersPage() {
    const [users, currentUser] = await Promise.all([
        prisma.user.findMany({
            orderBy: { createdAt: 'desc' }
        }),
        requireDashboardUser(),
    ]);

    return <UserManager initialUsers={users} currentUserEmail={currentUser.email} />;
}
