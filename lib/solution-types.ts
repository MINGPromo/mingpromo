export interface SolutionBenefitInput {
  id?: string;
  titleEn: string;
  titleId: string;
  descriptionEn: string;
  descriptionId: string;
}

export type SolutionFilterGroup = "location" | "media";

export function normalizeFilterGroup(value?: string | null): SolutionFilterGroup {
  return value === "media" ? "media" : "location";
}

export interface SolutionFilterInput {
  id?: string;
  key: string;
  labelEn: string;
  labelId: string;
  group?: string;
}

export interface SolutionProductInput {
  id?: string;
  nameEn: string;
  nameId: string;
  imageUrl: string;
  imageAltEn: string;
  imageAltId: string;
  tagLabelEn: string;
  tagLabelId: string;
  filterKeys: string;
  href: string;
  isActive: boolean;
  slug?: string | null;
  templateVariant?: string | null;
  detailTitleEn?: string | null;
  detailTitleId?: string | null;
  detailDescriptionEn?: string | null;
  detailDescriptionId?: string | null;
  detailBodyEn?: string | null;
  detailBodyId?: string | null;
  detailHeroImage?: string | null;
  heroPrimaryCtaLabelEn?: string | null;
  heroPrimaryCtaLabelId?: string | null;
  heroPrimaryCtaHref?: string | null;
  heroSecondaryCtaLabelEn?: string | null;
  heroSecondaryCtaLabelId?: string | null;
  heroSecondaryCtaHref?: string | null;
  valueBarTextEn?: string | null;
  valueBarTextId?: string | null;
  valueBarCtaLabelEn?: string | null;
  valueBarCtaLabelId?: string | null;
  valueBarCtaHref?: string | null;
  showcaseTitleEn?: string | null;
  showcaseTitleId?: string | null;
  showcaseDescriptionEn?: string | null;
  showcaseDescriptionId?: string | null;
  showcaseMediaUrl?: string | null;
  showcaseMediaType?: string | null;
  showcaseMetaTitleEn?: string | null;
  showcaseMetaTitleId?: string | null;
  showcaseMetaDescEn?: string | null;
  showcaseMetaDescId?: string | null;
  worksTitleEn?: string | null;
  worksTitleId?: string | null;
  worksDescriptionEn?: string | null;
  worksDescriptionId?: string | null;
  guidesTitleEn?: string | null;
  guidesTitleId?: string | null;
  guidesDescriptionEn?: string | null;
  guidesDescriptionId?: string | null;
  ctaImage?: string | null;
  ctaBadgeEn?: string | null;
  ctaBadgeId?: string | null;
  ctaTitleEn?: string | null;
  ctaTitleId?: string | null;
  ctaEmphasisEn?: string | null;
  ctaEmphasisId?: string | null;
  ctaDescriptionEn?: string | null;
  ctaDescriptionId?: string | null;
  ctaButtonLabelEn?: string | null;
  ctaButtonLabelId?: string | null;
  ctaButtonHref?: string | null;
  seoTitleEn?: string | null;
  seoTitleId?: string | null;
  seoDescriptionEn?: string | null;
  seoDescriptionId?: string | null;
  heroTitleFontId?: string | null;
  detailTitleFontId?: string | null;
  detailDescFontId?: string | null;
  detailBodyFontId?: string | null;
  titleSplitWords?: number | null;
  mockupPresetId?: string | null;
  mockupPreset?: {
    id: string;
    name: string;
    slug: string;
    engineType: string;
    backgroundImageUrl: string | null;
    cornersJson: string | null;
    ledScanlines: boolean;
    configJson: string | null;
    isActive: boolean;
    order: number;
  } | null;
  gallery?: SolutionProductGalleryInput[];
  features?: SolutionProductFeatureInput[];
  locations?: SolutionProductLocationInput[];
  caseStudies?: SolutionProductCaseStudyInput[];
  insights?: SolutionProductInsightInput[];
  faqCategories?: FaqCategoryInput[];
}

export interface SolutionProductGalleryInput { id?: string; imageUrl: string; altEn: string; altId: string; order?: number; }
export interface SolutionProductFeatureInput { id?: string; key: string; labelEn: string; labelId: string; titleEn: string; titleId: string; bodyEn: string; bodyId: string; cityTags?: string; order?: number; }
export interface SolutionProductLocationInput { id?: string; labelEn: string; labelId: string; order?: number; }
export interface SolutionProductCaseStudyInput {
  id?: string;
  productId?: string;
  slug?: string | null;
  clientName: string;
  titleEn: string;
  titleId: string;
  descriptionEn: string;
  descriptionId: string;
  imageUrl: string;
  href: string;
  location?: string;
  period?: string;
  heroTitleEn?: string | null;
  heroTitleId?: string | null;
  heroEmphasisEn?: string | null;
  heroEmphasisId?: string | null;
  heroPrimaryCtaLabelEn?: string | null;
  heroPrimaryCtaLabelId?: string | null;
  heroPrimaryCtaHref?: string | null;
  heroSecondaryCtaLabelEn?: string | null;
  heroSecondaryCtaLabelId?: string | null;
  heroSecondaryCtaHref?: string | null;
  storyTitleEn?: string | null;
  storyTitleId?: string | null;
  storyLeadEn?: string | null;
  storyLeadId?: string | null;
  challengeTitleEn?: string | null;
  challengeTitleId?: string | null;
  challengeBodyEn?: string | null;
  challengeBodyId?: string | null;
  solutionTitleEn?: string | null;
  solutionTitleId?: string | null;
  solutionBodyEn?: string | null;
  solutionBodyId?: string | null;
  executionTitleEn?: string | null;
  executionTitleId?: string | null;
  executionDescEn?: string | null;
  executionDescId?: string | null;
  executionImage1?: string | null;
  executionImage2?: string | null;
  executionCaptionEn?: string | null;
  executionCaptionId?: string | null;
  outcomesTitleEn?: string | null;
  outcomesTitleId?: string | null;
  outcomesDescEn?: string | null;
  outcomesDescId?: string | null;
  metric1Value?: string | null;
  metric1LabelEn?: string | null;
  metric1LabelId?: string | null;
  metric2Value?: string | null;
  metric2LabelEn?: string | null;
  metric2LabelId?: string | null;
  metric3Value?: string | null;
  metric3LabelEn?: string | null;
  metric3LabelId?: string | null;
  lockTitleEn?: string | null;
  lockTitleId?: string | null;
  lockDescEn?: string | null;
  lockDescId?: string | null;
  lockCtaLabelEn?: string | null;
  lockCtaLabelId?: string | null;
  lockCtaHref?: string | null;
  outcomesFootnoteEn?: string | null;
  outcomesFootnoteId?: string | null;
  seoTitleEn?: string | null;
  seoTitleId?: string | null;
  seoDescriptionEn?: string | null;
  seoDescriptionId?: string | null;
  order?: number;
  isActive: boolean;
  content?: string;
  authorId?: string | null;
  author?: { id: string; name: string | null } | null;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}
export interface SolutionInsightPostInput { id: string; title: string; slug: string; excerpt?: string | null; coverImage?: string | null; }
export interface SolutionProductInsightInput { id?: string; postId: string; order?: number; post?: SolutionInsightPostInput; }

export type FaqScope = "GLOBAL" | "SOLUTION" | "PRODUCT";

export interface FaqItemInput {
  id?: string;
  categoryId?: string;
  questionEn: string;
  questionId: string;
  answerEn: string;
  answerId: string;
  order?: number;
  isActive?: boolean;
}

export interface FaqCategoryInput {
  id?: string;
  scope?: FaqScope;
  solutionPageId?: string | null;
  productId?: string | null;
  key: string;
  labelEn: string;
  labelId: string;
  order?: number;
  items: FaqItemInput[];
}

export type SolutionFaqItemInput = FaqItemInput;
export type SolutionFaqCategoryInput = FaqCategoryInput;

export interface SolutionPageInput {
  id?: string;
  slug: string;
  badgeText: string;
  navLabelEn: string;
  navLabelId: string;
  overviewHeadlineEn: string;
  overviewHeadlineId: string;
  heroTitleEn: string;
  heroTitleId: string;
  heroDescriptionEn: string;
  heroDescriptionId: string;
  heroImage: string;
  primaryCtaLabelEn: string;
  primaryCtaLabelId: string;
  primaryCtaHref: string;
  secondaryCtaLabelEn: string;
  secondaryCtaLabelId: string;
  secondaryCtaHref: string;
  introEyebrowEn: string;
  introEyebrowId: string;
  introTitleEn: string;
  introTitleId: string;
  introBodyEn: string;
  introBodyId: string;
  introImage: string;
  benefitsTitleEn: string;
  benefitsTitleId: string;
  benefitsDescriptionEn: string;
  benefitsDescriptionId: string;
  productsTitleEn: string;
  productsTitleId: string;
  productsDescriptionEn: string;
  productsDescriptionId: string;
  faqTitleEn: string;
  faqTitleId: string;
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
  heroTitleFontId?: string | null;
  heroDescFontId?: string | null;
  introTitleFontId?: string | null;
  introBodyFontId?: string | null;
  ctaTitleFontId?: string | null;
  ctaDescFontId?: string | null;
  published: boolean;
  order: number;
  templateVariant?: string;
  benefits: SolutionBenefitInput[];
  filters: SolutionFilterInput[];
  products: SolutionProductInput[];
  faqCategories: SolutionFaqCategoryInput[];
}

export interface SolutionNavLink {
  slug: string;
  badgeText: string;
  navLabelEn: string;
  navLabelId: string;
  products?: {
    slug: string | null;
    nameEn: string;
    nameId: string;
  }[];
}

export function createDefaultProductTemplate(page: SolutionPageInput): SolutionProductInput {
  let counter = page.products.length + 1;
  let slug = `new-product-${counter}`;
  const existingSlugs = new Set(page.products.map((p) => p.slug).filter(Boolean));
  while (existingSlugs.has(slug)) {
    counter += 1;
    slug = `new-product-${counter}`;
  }

  const defaultHero = page.heroImage || "/assets/solutions/the-movement/mobile-led.webp";

  return {
    nameEn: `New Product ${counter}`,
    nameId: `Produk Baru ${counter}`,
    imageUrl: defaultHero,
    imageAltEn: "New product visual",
    imageAltId: "Visual produk baru",
    tagLabelEn: "Media Format",
    tagLabelId: "Format Media",
    filterKeys: page.filters[0]?.key || "",
    href: "/#contact",
    isActive: true,
    slug,
    templateVariant: "movement",
    detailTitleEn: "Reach Audiences Where They Move Every Day",
    detailTitleId: "Jangkau Audiens di Setiap Pergerakan Harian Mereka",
    detailDescriptionEn: "HIGH-IMPACT OUTDOOR MEDIA BUILT FOR MAXIMUM BRAND VISIBILITY",
    detailDescriptionId: "MEDIA LUAR RUANG BERDAMPAK TINGGI UNTUK VISIBILITAS BRAND MAKSIMAL",
    detailBodyEn:
      "Describe how this product connects brands with audiences across key locations, high-traffic corridors, and daily touchpoints.",
    detailBodyId:
      "Jelaskan bagaimana produk ini menghubungkan brand dengan audiens di lokasi strategis, koridor padat lalu lintas, dan titik temu harian.",
    detailHeroImage: defaultHero,
    heroPrimaryCtaLabelEn: "Book Campaign",
    heroPrimaryCtaLabelId: "Pesan Kampanye",
    heroPrimaryCtaHref: "#contact",
    heroSecondaryCtaLabelEn: "View Specs",
    heroSecondaryCtaLabelId: "Lihat Spesifikasi",
    heroSecondaryCtaHref: "#showcase",
    valueBarTextEn:
      "Not sure which setup fits your goal and budget? Tell us your target cities and dates. We'll recommend the most efficient plan.",
    valueBarTextId:
      "Belum yakin setup mana yang sesuai dengan tujuan dan budget Anda? Sampaikan kota dan tanggal target Anda. Kami akan merekomendasikan paket terbaik.",
    valueBarCtaLabelEn: "Talk With Us",
    valueBarCtaLabelId: "Hubungi Kami",
    valueBarCtaHref: "#contact",
    showcaseTitleEn: `Meet New Product ${counter}`,
    showcaseTitleId: `Kenali Produk Baru ${counter}`,
    showcaseDescriptionEn: "Engineered for High Visibility & Recall",
    showcaseDescriptionId: "Dirancang untuk Visibilitas & Daya Ingat Tinggi",
    showcaseMediaUrl: defaultHero,
    showcaseMediaType: "image",
    showcaseMetaTitleEn: "Interactive Preview",
    showcaseMetaTitleId: "Preview Interaktif",
    showcaseMetaDescEn:
      "Sharp display quality, prime positioning, and end-to-end operational support from MING Promotion.",
    showcaseMetaDescId:
      "Kualitas tampilan tajam, penempatan strategis, dan dukungan operasional penuh dari MING Promotion.",
    worksTitleEn: "Real Campaigns. Moving Brand Stories.",
    worksTitleId: "Kampanye Nyata. Cerita Brand yang Bergerak.",
    worksDescriptionEn:
      "See how brands use MING Promotion media solutions to bring their messages closer to audiences across Indonesia.",
    worksDescriptionId:
      "Lihat bagaimana brand menggunakan solusi media MING Promotion untuk membawa pesan lebih dekat ke audiens di seluruh Indonesia.",
    guidesTitleEn: "Guides & Insights",
    guidesTitleId: "Panduan & Insight",
    guidesDescriptionEn: "Read for detail insight",
    guidesDescriptionId: "Baca insight selengkapnya",
    ctaBadgeEn: "CAMPAIGN EXECUTION",
    ctaBadgeId: "EKSEKUSI KAMPANYE",
    ctaTitleEn: "Your city,",
    ctaTitleId: "Kota Anda,",
    ctaEmphasisEn: "our stage.",
    ctaEmphasisId: "panggung kami.",
    ctaDescriptionEn:
      "Tell us about your brand and campaign goals - our team will put together the best mix of OOH, DOOH, and mobile ads to reach them.",
    ctaDescriptionId:
      "Ceritakan brand dan tujuan kampanye Anda - tim kami akan menyusun kombinasi OOH, DOOH, dan iklan bergerak terbaik untuk menjangkaunya.",
    ctaButtonLabelEn: "Request a Proposal",
    ctaButtonLabelId: "Minta Proposal",
    ctaButtonHref: "/#contact",
    gallery: [
      { imageUrl: defaultHero, altEn: "Primary product view", altId: "Tampilan utama produk" },
      { imageUrl: page.introImage || defaultHero, altEn: "Secondary product view", altId: "Tampilan kedua produk" },
    ],
    features: [
      {
        key: "tab1",
        labelEn: "TAB 1",
        labelId: "TAB 1",
        titleEn: "HIGH-VISIBILITY PLACEMENT",
        titleId: "PENEMPATAN VISIBILITAS TINGGI",
        bodyEn: "Strategic coverage across commercial districts, main roads, and high-dwell-time destinations.",
        bodyId: "Jangkauan strategis di kawasan komersial, jalan utama, dan destinasi dengan waktu singgah tinggi.",
        cityTags: "JAKARTA, BANDUNG, BEKASI",
      },
      {
        key: "tab2",
        labelEn: "TAB 2",
        labelId: "TAB 2",
        titleEn: "FLEXIBLE CAMPAIGN SCHEDULING",
        titleId: "PENJADWALAN KAMPANYE FLEKSIBEL",
        bodyEn: "Tailor your campaign timing and creative rotation to match peak audience traffic.",
        bodyId: "Sesuaikan waktu tayang dan rotasi materi iklan mengikuti jam padat audiens.",
        cityTags: "SURABAYA, SEMARANG, BALI",
      },
      {
        key: "tab3",
        labelEn: "TAB 3",
        labelId: "TAB 3",
        titleEn: "ACCOUNTABLE REPORTING",
        titleId: "PELAPORAN TERUKUR",
        bodyEn: "Includes installation documentation, monitoring logs, and campaign delivery reports.",
        bodyId: "Dilengkapi dokumentasi pemasangan, log pemantauan, dan laporan penayangan kampanye.",
        cityTags: "MEDAN, MAKASSAR, YOGYAKARTA",
      },
    ],
    locations: [],
    caseStudies: [
      {
        clientName: "Featured Brand",
        titleEn: "Sample Brand Campaign",
        titleId: "Contoh Kampanye Brand",
        descriptionEn: "Example case study showing how this product drives awareness in major cities.",
        descriptionId: "Contoh studi kasus bagaimana produk ini mendorong awareness di kota besar.",
        imageUrl: defaultHero,
        href: "#contact",
        isActive: true,
      },
    ],
    insights: [],
    faqCategories: [],
  };
}
