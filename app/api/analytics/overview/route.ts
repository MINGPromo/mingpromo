import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireDashboardUser } from "@/lib/dashboard-auth";

interface RawEventRow {
  eventType: string;
  path: string;
  entitySlug: string | null;
  source: string;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  deviceType: string;
  browser: string | null;
  locale: string;
  sessionId: string;
  metadata: string | null;
  createdAt: Date;
}

function pctDelta(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Number((((current - previous) / previous) * 100).toFixed(1));
}

function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export async function GET(request: Request) {
  try {
    await requireDashboardUser();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const range = searchParams.get("range") || "30d";
    const localeFilter = searchParams.get("locale") || "all";
    const deviceFilter = searchParams.get("device") || "all";
    const customFrom = searchParams.get("from");
    const customTo = searchParams.get("to");

    const now = new Date();
    let endDate = new Date(now);
    let startDate = new Date(now);

    if (range === "custom" && customFrom && customTo) {
      const parsedFrom = new Date(`${customFrom}T00:00:00`);
      const parsedTo = new Date(`${customTo}T23:59:59.999`);
      if (!Number.isNaN(parsedFrom.getTime()) && !Number.isNaN(parsedTo.getTime()) && parsedFrom <= parsedTo) {
        startDate = parsedFrom;
        endDate = parsedTo;
      } else {
        startDate.setDate(endDate.getDate() - 29);
      }
    } else if (range === "7d") {
      startDate.setDate(endDate.getDate() - 6);
    } else if (range === "90d") {
      startDate.setDate(endDate.getDate() - 89);
    } else if (range === "12m") {
      startDate.setMonth(endDate.getMonth() - 12);
    } else {
      startDate.setDate(endDate.getDate() - 29);
    }
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(23, 59, 59, 999);

    const periodMs = Math.max(86_400_000, endDate.getTime() - startDate.getTime());
    const prevEnd = new Date(startDate.getTime() - 1);
    const prevStart = new Date(prevEnd.getTime() - periodMs);

    // Build filtered SQL conditions for AnalyticsEvent
    const filters: Prisma.Sql[] = [
      Prisma.sql`"createdAt" >= ${prevStart}`,
      Prisma.sql`"createdAt" <= ${endDate}`,
    ];
    if (localeFilter === "en" || localeFilter === "id") {
      filters.push(Prisma.sql`"locale" = ${localeFilter}`);
    }
    if (deviceFilter === "desktop" || deviceFilter === "mobile" || deviceFilter === "tablet") {
      filters.push(Prisma.sql`"deviceType" = ${deviceFilter}`);
    }
    const whereClause = Prisma.join(filters, " AND ");

    const fiveMinsAgo = new Date(Date.now() - 5 * 60 * 1000);

    const [
      rawEvents,
      realtimeEvents,
      inquiriesInWindow,
      unreadLeadsCount,
      recentLeads,
      solutions,
      products,
      posts,
      caseStudies,
      mockupPresets,
    ] = await Promise.all([
      prisma.$queryRaw<RawEventRow[]>`
        SELECT "eventType", "path", "entitySlug", "source", "utmSource", "utmMedium",
               "utmCampaign", "deviceType", "browser", "locale", "sessionId", "metadata", "createdAt"
        FROM "AnalyticsEvent"
        WHERE ${whereClause}
        ORDER BY "createdAt" ASC
      `,
      prisma.$queryRaw<{ path: string; sessionId: string; deviceType: string; createdAt: Date }[]>`
        SELECT "path", "sessionId", "deviceType", "createdAt"
        FROM "AnalyticsEvent"
        WHERE "createdAt" >= ${fiveMinsAgo}
        ORDER BY "createdAt" DESC
      `,
      prisma.contactInquiry.findMany({
        where: { createdAt: { gte: prevStart, lte: endDate } },
        select: {
          id: true,
          interests: true,
          preferredArea: true,
          status: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.contactInquiry.count({ where: { status: "new" } }),
      prisma.contactInquiry.findMany({
        take: 8,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          company: true,
          email: true,
          interests: true,
          preferredArea: true,
          status: true,
          createdAt: true,
        },
      }),
      prisma.solutionPage.findMany({
        select: {
          id: true,
          slug: true,
          navLabelEn: true,
          navLabelId: true,
          _count: { select: { products: true } },
        },
        orderBy: { order: "asc" },
      }),
      prisma.solutionProduct.findMany({
        select: {
          id: true,
          slug: true,
          nameEn: true,
          nameId: true,
          imageUrl: true,
          mockupPresetId: true,
          solutionPage: { select: { slug: true, navLabelEn: true } },
        },
      }),
      prisma.post.findMany({
        select: {
          id: true,
          slug: true,
          title: true,
          published: true,
          coverImage: true,
          excerpt: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.solutionProductCaseStudy.findMany({
        select: {
          id: true,
          slug: true,
          titleEn: true,
          clientName: true,
          imageUrl: true,
          isActive: true,
        },
      }),
      prisma.mockupPreset.findMany({
        select: {
          id: true,
          name: true,
          slug: true,
          engineType: true,
          isActive: true,
        },
      }),
    ]);

    // Partition events & inquiries into current vs previous period
    const curEvents: RawEventRow[] = [];
    const prevEvents: RawEventRow[] = [];
    for (const ev of rawEvents) {
      const t = new Date(ev.createdAt).getTime();
      if (t >= startDate.getTime()) curEvents.push(ev);
      else prevEvents.push(ev);
    }

    const curInquiries = inquiriesInWindow.filter((i) => i.createdAt.getTime() >= startDate.getTime());
    const prevInquiries = inquiriesInWindow.filter((i) => i.createdAt.getTime() < startDate.getTime());

    // --- STAGE 2: Core KPIs ---
    const curSessions = new Set<string>();
    const prevSessions = new Set<string>();
    let curPageviews = 0;
    let prevPageviews = 0;
    let curMockup = 0;
    let prevMockup = 0;
    let curWaClicks = 0;
    let curContactClicks = 0;

    for (const ev of curEvents) {
      curSessions.add(ev.sessionId);
      if (ev.eventType === "pageview") curPageviews++;
      if (ev.eventType === "mockup_view" || ev.eventType === "mockup_interact" || ev.eventType === "mockup_download") {
        curMockup++;
      }
      if (ev.eventType === "cta_click") {
        if (ev.entitySlug === "whatsapp") curWaClicks++;
        else curContactClicks++;
      }
    }
    for (const ev of prevEvents) {
      prevSessions.add(ev.sessionId);
      if (ev.eventType === "pageview") prevPageviews++;
      if (ev.eventType === "mockup_view" || ev.eventType === "mockup_interact" || ev.eventType === "mockup_download") {
        prevMockup++;
      }
    }

    const uniqueVisitors = curSessions.size;
    const prevUniqueVisitors = prevSessions.size;
    const totalLeads = curInquiries.length;
    const prevTotalLeads = prevInquiries.length;
    const convRate = uniqueVisitors > 0 ? Number(((totalLeads / uniqueVisitors) * 100).toFixed(2)) : 0;
    const prevConvRate = prevUniqueVisitors > 0 ? Number(((prevTotalLeads / prevUniqueVisitors) * 100).toFixed(2)) : 0;

    // Daily or Monthly Trend Series (monthly for > 95 days like 12M so chart stays crisp)
    const spanDays = Math.ceil((endDate.getTime() - startDate.getTime()) / 86_400_000);
    const useMonthly = spanDays > 95;
    const toBucketKey = (d: Date) =>
      useMonthly
        ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
        : toDateKey(d);

    const dayMap = new Map<
      string,
      { date: string; sessions: Set<string>; pageviews: number; leads: number; mockup: number }
    >();
    const cursor = new Date(startDate);
    while (cursor <= endDate) {
      const key = toBucketKey(cursor);
      if (!dayMap.has(key)) {
        dayMap.set(key, { date: key, sessions: new Set(), pageviews: 0, leads: 0, mockup: 0 });
      }
      if (useMonthly) {
        cursor.setMonth(cursor.getMonth() + 1, 1);
      } else {
        cursor.setDate(cursor.getDate() + 1);
      }
    }

    for (const ev of curEvents) {
      const key = toBucketKey(new Date(ev.createdAt));
      const bucket = dayMap.get(key);
      if (!bucket) continue;
      bucket.sessions.add(ev.sessionId);
      if (ev.eventType === "pageview") bucket.pageviews++;
      if (ev.eventType === "mockup_view" || ev.eventType === "mockup_interact" || ev.eventType === "mockup_download") {
        bucket.mockup++;
      }
    }
    for (const inq of curInquiries) {
      const key = toBucketKey(inq.createdAt);
      const bucket = dayMap.get(key);
      if (bucket) bucket.leads++;
    }

    const trendSeries = Array.from(dayMap.values()).map((b) => ({
      date: b.date,
      visitors: b.sessions.size,
      pageviews: b.pageviews,
      leads: b.leads,
      mockup: b.mockup,
    }));

    // Traffic Sources Breakdown (based on unique sessions' first pageview/event)
    const sessionSourceMap = new Map<string, string>();
    for (const ev of curEvents) {
      if (!sessionSourceMap.has(ev.sessionId)) {
        sessionSourceMap.set(ev.sessionId, ev.source || "direct");
      }
    }
    const sourceCounts: Record<string, number> = {
      direct: 0,
      organic: 0,
      social: 0,
      referral: 0,
      utm: 0,
    };
    sessionSourceMap.forEach((src) => {
      sourceCounts[src] = (sourceCounts[src] || 0) + 1;
    });
    const totalSrcSessions = Math.max(1, sessionSourceMap.size);
    const trafficSources = Object.entries(sourceCounts)
      .map(([source, count]) => ({
        source,
        count,
        pct: Number(((count / totalSrcSessions) * 100).toFixed(1)),
      }))
      .sort((a, b) => b.count - a.count);

    // --- STAGE 3: MING Business Intelligence ---
    // Conversion Funnel (unique sessions reaching each stage)
    const funnelSolutionSessions = new Set<string>();
    const funnelEngagedSessions = new Set<string>();
    const funnelLeadSessions = new Set<string>();

    for (const ev of curEvents) {
      if (ev.path.startsWith("/solutions") || ev.path.startsWith("/our-solution")) {
        funnelSolutionSessions.add(ev.sessionId);
      }
      if (
        ev.eventType === "mockup_view" ||
        ev.eventType === "mockup_interact" ||
        ev.eventType === "mockup_download" ||
        ev.eventType === "cta_click" ||
        ev.eventType === "quiz_complete"
      ) {
        funnelEngagedSessions.add(ev.sessionId);
      }
      if (ev.eventType === "lead_submit") {
        funnelLeadSessions.add(ev.sessionId);
      }
    }

    const funnelStages = [
      { stage: "Website Visitors", count: uniqueVisitors },
      { stage: "Solution / Product Views", count: funnelSolutionSessions.size },
      { stage: "Mockup / CTA Engaged", count: funnelEngagedSessions.size },
      { stage: "Inquiries Submitted", count: Math.max(totalLeads, funnelLeadSessions.size) },
    ];

    // Leads by Solution Interest & Preferred Area
    const interestMap = new Map<string, number>();
    const areaMap = new Map<string, number>();
    for (const inq of curInquiries) {
      const area = (inq.preferredArea || "Unspecified").trim();
      areaMap.set(area, (areaMap.get(area) || 0) + 1);
      const parts = (inq.interests || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (parts.length === 0) {
        interestMap.set("General Inquiry", (interestMap.get("General Inquiry") || 0) + 1);
      } else {
        for (const p of parts) {
          interestMap.set(p, (interestMap.get(p) || 0) + 1);
        }
      }
    }
    const leadsByInterest = Array.from(interestMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
    const leadsByArea = Array.from(areaMap.entries())
      .map(([area, count]) => ({ area, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    // Solution & Product Performance
    const solutionPerformance = solutions.map((sol) => {
      const views = curEvents.filter(
        (e) => e.eventType === "pageview" && e.path.startsWith(`/solutions/${sol.slug}`)
      ).length;
      const mockupHits = curEvents.filter(
        (e) =>
          (e.eventType === "mockup_view" || e.eventType === "mockup_interact" || e.eventType === "mockup_download") &&
          e.path.startsWith(`/solutions/${sol.slug}`)
      ).length;
      const leads = curInquiries.filter((inq) =>
        (inq.interests || "").toLowerCase().includes(sol.navLabelEn.toLowerCase())
      ).length;
      return {
        slug: sol.slug,
        title: sol.navLabelEn,
        productCount: sol._count.products,
        views,
        mockupHits,
        leads,
      };
    });

    const productViewsMap = new Map<string, { views: number; mockups: number }>();
    for (const ev of curEvents) {
      if (ev.path.startsWith("/solutions/")) {
        const parts = ev.path.split("/").filter(Boolean);
        if (parts.length >= 3) {
          const pSlug = parts[2];
          const cur = productViewsMap.get(pSlug) || { views: 0, mockups: 0 };
          if (ev.eventType === "pageview") cur.views++;
          if (ev.eventType.startsWith("mockup_")) cur.mockups++;
          productViewsMap.set(pSlug, cur);
        }
      }
    }
    const topProducts = products
      .map((p) => {
        const pSlug = p.slug || p.id;
        const stats = productViewsMap.get(pSlug) || { views: 0, mockups: 0 };
        return {
          slug: pSlug,
          name: p.nameEn,
          solutionTitle: p.solutionPage?.navLabelEn || "-",
          solutionSlug: p.solutionPage?.slug || "",
          views: stats.views,
          mockups: stats.mockups,
          hasMockup: Boolean(p.mockupPresetId),
        };
      })
      .sort((a, b) => b.views + b.mockups * 2 - (a.views + a.mockups * 2))
      .slice(0, 8);

    // Mockup Analytics
    const presetCounts = new Map<string, number>();
    let mockupViews = 0;
    let mockupDownloads = 0;
    let mockupInteracts = 0;
    for (const ev of curEvents) {
      if (ev.eventType === "mockup_view") mockupViews++;
      if (ev.eventType === "mockup_interact") mockupInteracts++;
      if (ev.eventType === "mockup_download") mockupDownloads++;
      if (ev.eventType.startsWith("mockup_") && ev.metadata) {
        try {
          const meta = JSON.parse(ev.metadata);
          if (typeof meta.preset === "string" && meta.preset) {
            presetCounts.set(meta.preset, (presetCounts.get(meta.preset) || 0) + 1);
          }
        } catch {
          // ignore malformed metadata
        }
      }
    }
    const mockupAnalytics = {
      views: mockupViews,
      interactions: mockupInteracts,
      downloads: mockupDownloads,
      activeTemplates: mockupPresets.filter((m) => m.isActive).length,
      byEngine: {
        "2d_perspective": mockupPresets.filter((m) => m.engineType === "2d_perspective").length,
        "3d_truck": mockupPresets.filter((m) => m.engineType === "3d_truck").length,
        "3d_showcase": mockupPresets.filter((m) => m.engineType === "3d_showcase").length,
      },
      presetPopularity: Array.from(presetCounts.entries())
        .map(([preset, count]) => ({ preset, count }))
        .sort((a, b) => b.count - a.count),
    };

    // Content Performance (Blog Posts & Case Studies)
    const blogViewsMap = new Map<string, number>();
    const csViewsMap = new Map<string, number>();
    for (const ev of curEvents) {
      if (ev.eventType !== "pageview") continue;
      if (ev.path.startsWith("/blog/")) {
        const slug = ev.path.replace("/blog/", "").split("/")[0];
        blogViewsMap.set(slug, (blogViewsMap.get(slug) || 0) + 1);
      } else if (ev.path.startsWith("/case-studies/")) {
        const slug = ev.path.replace("/case-studies/", "").split("/")[0];
        csViewsMap.set(slug, (csViewsMap.get(slug) || 0) + 1);
      }
    }
    const topPosts = posts
      .map((p) => ({
        slug: p.slug,
        title: p.title,
        published: p.published,
        views: blogViewsMap.get(p.slug) || 0,
      }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 6);

    const topCaseStudies = caseStudies
      .map((cs) => {
        const csSlug = cs.slug || cs.id;
        return {
          slug: csSlug,
          title: cs.titleEn,
          clientName: cs.clientName,
          published: cs.isActive,
          views: csViewsMap.get(csSlug) || 0,
        };
      })
      .sort((a, b) => b.views - a.views)
      .slice(0, 6);

    // --- STAGE 4: Enterprise / Advanced ---
    // Realtime (last 5 mins)
    const rtSessions = new Set<string>();
    const rtPageCounts = new Map<string, number>();
    for (const ev of realtimeEvents) {
      rtSessions.add(ev.sessionId);
      rtPageCounts.set(ev.path, (rtPageCounts.get(ev.path) || 0) + 1);
    }
    const realtime = {
      activeVisitors: rtSessions.size,
      activePages: Array.from(rtPageCounts.entries())
        .map(([path, hits]) => ({ path, hits }))
        .sort((a, b) => b.hits - a.hits)
        .slice(0, 5),
    };

    // Device & Browser Breakdown
    const deviceSessions = new Map<string, string>();
    const browserSessions = new Map<string, string>();
    for (const ev of curEvents) {
      if (!deviceSessions.has(ev.sessionId)) deviceSessions.set(ev.sessionId, ev.deviceType || "desktop");
      if (!browserSessions.has(ev.sessionId)) browserSessions.set(ev.sessionId, ev.browser || "Other");
    }
    const devCounts: Record<string, number> = { desktop: 0, mobile: 0, tablet: 0 };
    deviceSessions.forEach((d) => {
      devCounts[d] = (devCounts[d] || 0) + 1;
    });
    const browserCounts = new Map<string, number>();
    browserSessions.forEach((b) => {
      browserCounts.set(b, (browserCounts.get(b) || 0) + 1);
    });
    const totalDev = Math.max(1, deviceSessions.size);
    const devices = {
      breakdown: Object.entries(devCounts).map(([device, count]) => ({
        device,
        count,
        pct: Number(((count / totalDev) * 100).toFixed(1)),
      })),
      browsers: Array.from(browserCounts.entries())
        .map(([browser, count]) => ({ browser, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5),
    };

    // UTM / QR Truck Campaigns
    const utmMap = new Map<string, { source: string; medium: string; campaign: string; sessions: Set<string>; hits: number }>();
    for (const ev of curEvents) {
      if (!ev.utmSource && !ev.utmCampaign) continue;
      const src = ev.utmSource || "(not set)";
      const med = ev.utmMedium || "(not set)";
      const cmp = ev.utmCampaign || "(not set)";
      const key = `${src}|${med}|${cmp}`;
      const existing = utmMap.get(key) || { source: src, medium: med, campaign: cmp, sessions: new Set(), hits: 0 };
      existing.sessions.add(ev.sessionId);
      existing.hits++;
      utmMap.set(key, existing);
    }
    const utmCampaigns = Array.from(utmMap.values())
      .map((u) => ({
        source: u.source,
        medium: u.medium,
        campaign: u.campaign,
        visitors: u.sessions.size,
        hits: u.hits,
      }))
      .sort((a, b) => b.visitors - a.visitors)
      .slice(0, 8);

    // CMS Content Health Audit
    const productsMissingImage = products.filter((p) => !p.imageUrl || !p.imageUrl.trim()).length;
    const productsMissingMockup = products.filter((p) => !p.mockupPresetId).length;
    const publishedPosts = posts.filter((p) => p.published);
    const postsMissingMeta = publishedPosts.filter((p) => !p.coverImage || !p.excerpt).length;
    const draftPosts = posts.length - publishedPosts.length;
    const totalChecks = Math.max(1, products.length * 2 + publishedPosts.length);
    const totalIssues = productsMissingImage + productsMissingMockup + postsMissingMeta;
    const healthScore = Math.max(0, Math.min(100, Math.round(((totalChecks - totalIssues) / totalChecks) * 100)));

    const cmsHealth = {
      score: healthScore,
      totalProducts: products.length,
      productsMissingImage,
      productsMissingMockup,
      totalPosts: posts.length,
      draftPosts,
      postsMissingMeta,
      totalCaseStudies: caseStudies.length,
    };

    return NextResponse.json({
      period: {
        range,
        startDate: toDateKey(startDate),
        endDate: toDateKey(endDate),
      },
      kpis: {
        uniqueVisitors: {
          current: uniqueVisitors,
          previous: prevUniqueVisitors,
          deltaPct: pctDelta(uniqueVisitors, prevUniqueVisitors),
        },
        pageviews: {
          current: curPageviews,
          previous: prevPageviews,
          deltaPct: pctDelta(curPageviews, prevPageviews),
        },
        totalLeads: {
          current: totalLeads,
          previous: prevTotalLeads,
          deltaPct: pctDelta(totalLeads, prevTotalLeads),
          waClicks: curWaClicks,
          contactClicks: curContactClicks,
        },
        conversionRate: {
          current: convRate,
          previous: prevConvRate,
          deltaPct: pctDelta(convRate, prevConvRate),
        },
        mockupInteractions: {
          current: curMockup,
          previous: prevMockup,
          deltaPct: pctDelta(curMockup, prevMockup),
        },
        unreadLeads: unreadLeadsCount,
      },
      trendSeries,
      trafficSources,
      funnelStages,
      leadsByInterest,
      leadsByArea,
      recentLeads,
      solutionPerformance,
      topProducts,
      mockupAnalytics,
      topPosts,
      topCaseStudies,
      realtime,
      devices,
      utmCampaigns,
      cmsHealth,
    });
  } catch (error) {
    console.error("Analytics overview error:", error);
    return NextResponse.json({ error: "Failed to load analytics overview" }, { status: 500 });
  }
}
