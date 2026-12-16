export interface KpiMetric {
  current: number;
  previous: number;
  deltaPct: number;
}

export interface AnalyticsOverviewData {
  period: {
    range: string;
    startDate: string;
    endDate: string;
  };
  kpis: {
    uniqueVisitors: KpiMetric;
    pageviews: KpiMetric;
    totalLeads: KpiMetric & { waClicks: number; contactClicks: number };
    conversionRate: KpiMetric;
    mockupInteractions: KpiMetric;
    unreadLeads: number;
  };
  trendSeries: Array<{
    date: string;
    visitors: number;
    pageviews: number;
    leads: number;
    mockup: number;
  }>;
  trafficSources: Array<{
    source: string;
    count: number;
    pct: number;
  }>;
  funnelStages: Array<{
    stage: string;
    count: number;
  }>;
  leadsByInterest: Array<{
    name: string;
    count: number;
  }>;
  leadsByArea: Array<{
    area: string;
    count: number;
  }>;
  recentLeads: Array<{
    id: string;
    name: string;
    company: string | null;
    email: string;
    interests: string;
    preferredArea: string;
    status: string;
    createdAt: string;
  }>;
  solutionPerformance: Array<{
    slug: string;
    title: string;
    productCount: number;
    views: number;
    mockupHits: number;
    leads: number;
  }>;
  topProducts: Array<{
    slug: string;
    name: string;
    solutionTitle: string;
    solutionSlug: string;
    views: number;
    mockups: number;
    hasMockup: boolean;
  }>;
  mockupAnalytics: {
    views: number;
    interactions: number;
    downloads: number;
    activeTemplates: number;
    byEngine: {
      "2d_perspective": number;
      "3d_truck": number;
      "3d_showcase": number;
    };
    presetPopularity: Array<{
      preset: string;
      count: number;
    }>;
  };
  topPosts: Array<{
    slug: string;
    title: string;
    published: boolean;
    views: number;
  }>;
  topCaseStudies: Array<{
    slug: string;
    title: string;
    clientName: string;
    published: boolean;
    views: number;
  }>;
  realtime: {
    activeVisitors: number;
    activePages: Array<{
      path: string;
      hits: number;
    }>;
  };
  devices: {
    breakdown: Array<{
      device: string;
      count: number;
      pct: number;
    }>;
    browsers: Array<{
      browser: string;
      count: number;
    }>;
  };
  utmCampaigns: Array<{
    source: string;
    medium: string;
    campaign: string;
    visitors: number;
    hits: number;
  }>;
  cmsHealth: {
    score: number;
    totalProducts: number;
    productsMissingImage: number;
    productsMissingMockup: number;
    totalPosts: number;
    draftPosts: number;
    postsMissingMeta: number;
    totalCaseStudies: number;
  };
}
