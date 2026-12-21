export interface FooterSocialLink {
  label: string;
  url: string;
}

export interface FooterConfig {
  logoUrl: string;
  addressEn: string;
  addressId: string;
  whatsappDisplay: string;
  whatsappUrl: string;
  newsletterTitleEn: string;
  newsletterTitleId: string;
  newsletterSubtitleEn: string;
  newsletterSubtitleId: string;
  careerUrl: string;
  sitemapUrl: string;
  socialLinks: FooterSocialLink[];
  copyrightText: string;
}

export const FOOTER_CONFIG_SETTING_KEY = "site_footer_config";

export const defaultFooterConfig: FooterConfig = {
  logoUrl: "/assets/logos/ming-footer-logo.png",
  addressEn:
    "Komplek Lodan Center Blok E nomor 5, RT.12/RW.5, Ancol, Kec. Pademangan, Jakarta Utara, Daerah Khusus Ibukota Jakarta 14430",
  addressId:
    "Komplek Lodan Center Blok E nomor 5, RT.12/RW.5, Ancol, Kec. Pademangan, Jakarta Utara, Daerah Khusus Ibukota Jakarta 14430",
  whatsappDisplay: "+62 859 2220 6600",
  whatsappUrl: "https://wa.me/6285922206600",
  newsletterTitleEn: "Don't Miss What's Next.",
  newsletterTitleId: "Jangan Lewatkan Tren Terbaru.",
  newsletterSubtitleEn: "Trends, ideas, and updates worth knowing.",
  newsletterSubtitleId: "Wawasan, gagasan, dan inovasi yang layak diketahui.",
  careerUrl: "",
  sitemapUrl: "",
  socialLinks: [
    { label: "INSTAGRAM", url: "https://instagram.com" },
    { label: "TIKTOK", url: "https://tiktok.com" },
    { label: "LINKEDIN", url: "https://linkedin.com" },
    { label: "THREAD", url: "https://threads.net" },
    { label: "YOUTUBE", url: "https://youtube.com" },
  ],
  copyrightText: "Copyright © 2026 MING PROMOTION. All rights reserved.",
};

export function normalizeFooterConfig(
  raw: unknown,
  legacyCareerUrl?: string,
  legacySitemapUrl?: string
): FooterConfig {
  const input = raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};

  const str = (key: keyof FooterConfig, fallback: string) => {
    const val = input[key];
    return typeof val === "string" && val.trim() ? val.trim() : fallback;
  };

  const socialLinksRaw = Array.isArray(input.socialLinks) ? input.socialLinks : defaultFooterConfig.socialLinks;
  const socialLinks: FooterSocialLink[] = socialLinksRaw
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const obj = item as Record<string, unknown>;
      const label = typeof obj.label === "string" ? obj.label.trim() : "";
      const url = typeof obj.url === "string" ? obj.url.trim() : "";
      if (!label || !url) return null;
      return { label, url };
    })
    .filter((item): item is FooterSocialLink => item !== null);

  return {
    logoUrl: str("logoUrl", defaultFooterConfig.logoUrl),
    addressEn: str("addressEn", defaultFooterConfig.addressEn),
    addressId: str("addressId", str("addressEn", defaultFooterConfig.addressId)),
    whatsappDisplay: str("whatsappDisplay", defaultFooterConfig.whatsappDisplay),
    whatsappUrl: str("whatsappUrl", defaultFooterConfig.whatsappUrl),
    newsletterTitleEn: str("newsletterTitleEn", defaultFooterConfig.newsletterTitleEn),
    newsletterTitleId: str("newsletterTitleId", defaultFooterConfig.newsletterTitleId),
    newsletterSubtitleEn: str("newsletterSubtitleEn", defaultFooterConfig.newsletterSubtitleEn),
    newsletterSubtitleId: str("newsletterSubtitleId", defaultFooterConfig.newsletterSubtitleId),
    careerUrl:
      typeof input.careerUrl === "string"
        ? input.careerUrl.trim()
        : (legacyCareerUrl ?? defaultFooterConfig.careerUrl).trim(),
    sitemapUrl:
      typeof input.sitemapUrl === "string"
        ? input.sitemapUrl.trim()
        : (legacySitemapUrl ?? defaultFooterConfig.sitemapUrl).trim(),
    socialLinks: socialLinks.length > 0 ? socialLinks : defaultFooterConfig.socialLinks,
    copyrightText: str("copyrightText", defaultFooterConfig.copyrightText),
  };
}
