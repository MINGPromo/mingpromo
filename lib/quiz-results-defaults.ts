export const SOLUTION_RESULT_KEYS = [
  "the-inside",
  "the-roadside",
  "the-movement",
  "the-experience",
  "the-brain",
] as const;

export type SolutionResultKey = (typeof SOLUTION_RESULT_KEYS)[number];

export interface QuizResultConfigItem {
  slug: SolutionResultKey;
  badge: string;
  imageUrl: string;
  href: string;
  titleEn: string;
  titleId: string;
  descEn: string;
  descId: string;
  roleEn: string;
  roleId: string;
  envEn: string;
  envId: string;
  formatEn: string;
  formatId: string;
}

export type QuizResultsConfigMap = Record<SolutionResultKey, QuizResultConfigItem>;

export const DEFAULT_QUIZ_RESULTS: QuizResultsConfigMap = {
  "the-inside": {
    slug: "the-inside",
    badge: "THE INSIDE",
    imageUrl: "/assets/media/eco-the-inside.webp",
    href: "/solutions/the-inside",
    titleEn: "THE INSIDE: Premium Mall Inventory",
    titleId: "THE INSIDE: Inventory Mall Premium",
    descEn:
      "Suspended digital atriums, giant LED screens, and elevator wraps in Indonesia's top shopping malls capture high-intent audiences directly at the point of decision.",
    descId:
      "Digital banner atrium gantung, giant LED, dan branding lift di pusat perbelanjaan terkemuka Indonesia menjangkau audiens tepat di titik pengambilan keputusan.",
    roleEn: "Role: High-Intent Point of Purchase",
    roleId: "Peran: Titik Keputusan Belanja",
    envEn: "Environment: 250+ Shopping Malls",
    envId: "Lingkungan: 250+ Pusat Perbelanjaan",
    formatEn: "Format: Indoor LED & Mall Branding",
    formatId: "Format: LED Indoor & Branding Mall",
  },
  "the-roadside": {
    slug: "the-roadside",
    badge: "THE ROADSIDE",
    imageUrl: "/assets/media/eco-the-roadside.webp",
    href: "/solutions/the-roadside",
    titleEn: "THE ROADSIDE: Prime Arterial DOOH & Billboards",
    titleId: "THE ROADSIDE: DOOH & Billboard Jalan Utama",
    descEn:
      "Large-format LED videotrons, 3D anamorphic screens, and strategic highway billboards command massive city-wide reach and unmissable daily commuter frequency.",
    descId:
      "Videotron LED ukuran besar, layar 3D anamorphic, dan billboard jalan protokol strategis untuk jangkauan masif seluruh kota dan frekuensi harian tertinggi.",
    roleEn: "Role: City-Wide Mass Awareness",
    roleId: "Peran: Kesadaran Massal Seluruh Kota",
    envEn: "Environment: Arterial Roads & Toll Corridors",
    envId: "Lingkungan: Jalan Protokol & Jalur Tol",
    formatEn: "Format: Roadside DOOH, JPO & Billboard",
    formatId: "Format: DOOH Jalan Raya, JPO & Billboard",
  },
  "the-movement": {
    slug: "the-movement",
    badge: "THE MOVEMENT",
    imageUrl: "/assets/media/eco-the-movement.webp",
    href: "/solutions/the-movement",
    titleEn: "THE MOVEMENT: Mobile LED & Roving Fleets",
    titleId: "THE MOVEMENT: Mobile LED & Armada Berjalan",
    descEn:
      "Dynamic Mobile LED trucks and custom Adsman fleets bring your campaign directly into high-density districts, events, and targeted street routes on your schedule.",
    descId:
      "Truk Mobile LED dinamis dan armada Adsman kustom membawa kampanye langsung ke distrik padat, acara, dan rute jalanan sesuai jadwal Anda.",
    roleEn: "Role: Dynamic Street-Level Reach",
    roleId: "Peran: Jangkauan Jalanan Dinamis",
    envEn: "Environment: Urban Hubs & Targeted Routes",
    envId: "Lingkungan: Pusat Kota & Rute Khusus",
    formatEn: "Format: Mobile LED & Adsman",
    formatId: "Format: Mobile LED & Adsman",
  },
  "the-experience": {
    slug: "the-experience",
    badge: "THE EXPERIENCE",
    imageUrl: "/assets/media/eco-the-experience.webp",
    href: "/solutions/the-experience",
    titleEn: "THE EXPERIENCE: Experiential & Brand Activation",
    titleId: "THE EXPERIENCE: Aktivasi Brand & Eksperiensial",
    descEn:
      "Transform public spaces with glass-walled Mobile Showcases, deployable Mobile Stages, and Transformers built for sampling, product demos, and live engagement.",
    descId:
      "Ubah ruang publik dengan Mobile Showcase kaca, Mobile Stage lipat, dan Transformers untuk sampling produk, demo interaktif, dan keterlibatan langsung.",
    roleEn: "Role: Physical Brand Immersion",
    roleId: "Peran: Pengalaman Brand Langsung",
    envEn: "Environment: Festivals, Malls & Pop-Up Zones",
    envId: "Lingkungan: Festival, Mall & Zona Pop-Up",
    formatEn: "Format: Mobile Showcase & Stage",
    formatId: "Format: Mobile Showcase & Panggung",
  },
  "the-brain": {
    slug: "the-brain",
    badge: "THE BRAIN",
    imageUrl: "/assets/media/eco-the-brain.webp",
    href: "/solutions/the-brain",
    titleEn: "THE BRAIN: Data-Driven OOH & Attribution",
    titleId: "THE BRAIN: Pengukuran & Atribusi OOH Berbasis Data",
    descEn:
      "Audience intelligence, traffic analytics, and mobile retargeting connecting real-world DOOH exposure with measurable digital campaign attribution.",
    descId:
      "Analitik audiens, pengukuran impresi lalu lintas, dan retargeting seluler yang menghubungkan paparan DOOH dengan atribusi kampanye terukur.",
    roleEn: "Role: Audience Intelligence & ROI",
    roleId: "Peran: Analitik Audiens & ROI",
    envEn: "Environment: Transit & Urban Corridors",
    envId: "Lingkungan: Koridor Transit & Perkotaan",
    formatEn: "Format: Programmatic & Attribution",
    formatId: "Format: Programmatic & Atribusi",
  },
};

export function parseQuizResultsConfig(raw?: string | null): QuizResultsConfigMap {
  if (!raw) return DEFAULT_QUIZ_RESULTS;
  try {
    const parsed = JSON.parse(raw) as Partial<Record<SolutionResultKey, Partial<QuizResultConfigItem>>>;
    const merged = { ...DEFAULT_QUIZ_RESULTS };
    for (const key of SOLUTION_RESULT_KEYS) {
      if (parsed[key]) {
        merged[key] = { ...DEFAULT_QUIZ_RESULTS[key], ...parsed[key], slug: key };
      }
    }
    return merged;
  } catch {
    return DEFAULT_QUIZ_RESULTS;
  }
}
