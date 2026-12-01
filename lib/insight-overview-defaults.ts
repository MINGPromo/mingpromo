export interface InsightFilterSubtitleItem {
  slug: string;
  subtitleEn: string;
  subtitleId: string;
}

export interface InsightOverviewInput {
  heroTitleEn: string;
  heroTitleId: string;
  heroDescriptionEn: string;
  heroDescriptionId: string;
  heroImage: string;
  sectionTitleEn: string;
  sectionTitleId: string;
  internalLinkTextEn: string;
  internalLinkTextId: string;
  filterConfigJson: string;
  ctaTitleEn: string;
  ctaTitleId: string;
  ctaEmphasisEn: string;
  ctaEmphasisId: string;
  ctaDescriptionEn: string;
  ctaDescriptionId: string;
  ctaButtonLabelEn: string;
  ctaButtonLabelId: string;
  ctaButtonHref: string;
  seoTitleEn: string;
  seoTitleId: string;
  seoDescriptionEn: string;
  seoDescriptionId: string;
}

export const defaultInsightFilterSubtitles: InsightFilterSubtitleItem[] = [
  {
    slug: "the-brain",
    subtitleEn: "MEASUREMENT & INTELLIGENCE",
    subtitleId: "PENGUKURAN & INTELIJEN",
  },
  {
    slug: "the-inside",
    subtitleEn: "PREMIUM MALL LED & INDOOR BRANDING",
    subtitleId: "LED MAL PREMIUM & BRANDING INDOOR",
  },
  {
    slug: "the-roadside",
    subtitleEn: "ROADSIDE DOOH, BILLBOARD, JPO & HOP",
    subtitleId: "DOOH TEPI JALAN, BILLBOARD, JPO & HOP",
  },
  {
    slug: "the-movement",
    subtitleEn: "MOBILE LED, ADSMAN",
    subtitleId: "MOBILE LED, ADSMAN",
  },
  {
    slug: "the-experience",
    subtitleEn: "MOBILE SHOWCASE, MOBILE STAGE, TRANSFORMER, BRAND ACTIVATION",
    subtitleId: "MOBILE SHOWCASE, MOBILE STAGE, TRANSFORMER, AKTIVASI BRAND",
  },
];

export const insightOverviewDefaults: InsightOverviewInput = {
  heroTitleEn: "INSIGHT.",
  heroTitleId: "INSIGHT.",
  heroDescriptionEn:
    "Explore outdoor advertising strategies, media innovations, and campaign insights across Indonesia's urban landscape.",
  heroDescriptionId:
    "Jelajahi strategi iklan luar ruang, inovasi media, dan wawasan kampanye di lanskap perkotaan Indonesia.",
  heroImage: "/assets/media/eco-the-roadside.webp",
  sectionTitleEn: "INSIGHT",
  sectionTitleId: "INSIGHT",
  internalLinkTextEn: "OOH . ADVERTISING . MOBILE LED . (INTERNAL LINK TO RELEVANT CATEGORY)",
  internalLinkTextId: "OOH . ADVERTISING . MOBILE LED . (TAUTAN INTERNAL KE KATEGORI TERKAIT)",
  filterConfigJson: JSON.stringify(defaultInsightFilterSubtitles),
  ctaTitleEn: "Your city,",
  ctaTitleId: "Kota Anda,",
  ctaEmphasisEn: "our stage.",
  ctaEmphasisId: "panggung kami.",
  ctaDescriptionEn:
    "Tell us about your brand and campaign goals - our team will put together the best mix of OOH, DOOH, and mobile ads to reach them.",
  ctaDescriptionId:
    "Beri tahu kami tentang brand dan tujuan kampanye Anda - tim kami akan menyusun kombinasi terbaik OOH, DOOH, dan iklan mobile untuk mencapainya.",
  ctaButtonLabelEn: "Request a Proposal >",
  ctaButtonLabelId: "Minta Proposal >",
  ctaButtonHref: "/#contact",
  seoTitleEn: "Insight & Articles | MING Media Promotion",
  seoTitleId: "Insight & Artikel | MING Media Promotion",
  seoDescriptionEn:
    "Explore OOH, DOOH, Mobile LED, and experiential marketing insights from MING Media Promotion.",
  seoDescriptionId:
    "Jelajahi wawasan OOH, DOOH, Mobile LED, dan pemasaran eksperiensial dari MING Media Promotion.",
};

export function parseInsightFilterConfig(raw: string | null | undefined): InsightFilterSubtitleItem[] {
  if (!raw) return defaultInsightFilterSubtitles;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // Fallback to defaults when JSON is malformed
  }
  return defaultInsightFilterSubtitles;
}
