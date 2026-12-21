import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session-token";

export async function hasValidDashboardSession(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const payload = await verifySessionToken(token);
  if (!payload) return false;

  const user = await prisma.user.findUnique({
    where: { email: payload.email },
    select: { id: true },
  });
  return Boolean(user);
}

export async function requireDashboardUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const payload = await verifySessionToken(token);

  if (!payload) {
    throw new Error("Unauthorized");
  }

  const user = await prisma.user.findUnique({
    where: { email: payload.email },
    select: { id: true, email: true, name: true },
  });

  if (!user) {
    throw new Error("Unauthorized");
  }

  return user;
}
