import { prisma } from "@/lib/db";
import {
  normalizeRedirectStatusCode,
  type RedirectMap,
} from "@/lib/redirects";

export interface RedirectRuleRecord {
  id: string;
  sourcePath: string;
  destinationPath: string;
  statusCode: number;
  isActive: boolean;
  note: string;
  createdAt: Date;
  updatedAt: Date;
}

const globalForRedirects = globalThis as unknown as {
  __mingRedirectMapCache?: {
    data: RedirectMap;
    expiresAt: number;
  };
};

const NODE_CACHE_TTL_MS = 60_000;

export function invalidateRedirectMapCache(): void {
  globalForRedirects.__mingRedirectMapCache = undefined;
}

export async function getActiveRedirectMap(): Promise<RedirectMap> {
  const now = Date.now();
  const cached = globalForRedirects.__mingRedirectMapCache;
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }

  try {
    const rows = await prisma.redirectRule.findMany({
      where: { isActive: true },
      select: {
        sourcePath: true,
        destinationPath: true,
        statusCode: true,
      },
    });

    const map: RedirectMap = {};
    for (const row of rows) {
      map[row.sourcePath.toLowerCase()] = {
        destinationPath: row.destinationPath,
        statusCode: normalizeRedirectStatusCode(row.statusCode),
      };
    }

    globalForRedirects.__mingRedirectMapCache = {
      data: map,
      expiresAt: now + NODE_CACHE_TTL_MS,
    };

    return map;
  } catch (error) {
    console.error("[redirects] Failed to load active redirect rules:", error);
    return cached?.data ?? {};
  }
}

export async function listRedirectRules(): Promise<RedirectRuleRecord[]> {
  return prisma.redirectRule.findMany({
    orderBy: [{ isActive: "desc" }, { updatedAt: "desc" }],
  });
}
