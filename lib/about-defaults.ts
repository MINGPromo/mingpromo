export interface AboutPageConfigInput {
  heroTitleLine1En: string;
  heroTitleLine1Id: string;
  heroTitleEmphasisEn: string;
  heroTitleEmphasisId: string;
  heroSubtitleEn: string;
  heroSubtitleId: string;
  heroImage: string;
  heroPrimaryCtaLabelEn: string;
  heroPrimaryCtaLabelId: string;
  heroPrimaryCtaHref: string;
  heroSecondaryCtaLabelEn: string;
  heroSecondaryCtaLabelId: string;
  heroSecondaryCtaHref: string;
  whoEyebrowEn: string;
  whoEyebrowId: string;
  whoTitleLine1En: string;
  whoTitleLine1Id: string;
  whoTitleEmphasisEn: string;
  whoTitleEmphasisId: string;
  whoTitleLine2En: string;
  whoTitleLine2Id: string;
  whoBodyEn: string;
  whoBodyId: string;
  whoImage: string;
  journeyEyebrowEn: string;
  journeyEyebrowId: string;
  journeyTitleLine1En: string;
  journeyTitleLine1Id: string;
  journeyTitleEmphasisEn: string;
  journeyTitleEmphasisId: string;
  journeyDescriptionEn: string;
  journeyDescriptionId: string;
  careerEyebrowEn: string;
  careerEyebrowId: string;
  careerTitleLine1En: string;
  careerTitleLine1Id: string;
  careerTitleEmphasisEn: string;
  careerTitleEmphasisId: string;
  careerDescriptionEn: string;
  careerDescriptionId: string;
  careerImage: string;
  careerOpeningsTitleEn: string;
  careerOpeningsTitleId: string;
  seoTitleEn: string;
  seoTitleId: string;
  seoDescriptionEn: string;
  seoDescriptionId: string;
}

export interface AboutMilestoneInput {
  id?: string;
  year: string;
  imageUrl: string;
  descriptionEn: string;
  descriptionId: string;
  isLatest: boolean;
}

export interface AboutJobOpeningInput {
  id?: string;
  titleEn: string;
  titleId: string;
  departmentEn: string;
  departmentId: string;
  cardStyle: "image" | "highlight" | string;
  coverImage: string;
  descriptionEn: string;
  descriptionId: string;
  highlightsEn: string;
  highlightsId: string;
  location: string;
  employmentType: string;
  experience: string;
  applyHref: string;
  isActive: boolean;
}

export const aboutPageDefaults: AboutPageConfigInput = {
  heroTitleLine1En: "Beyond Spaces.",
  heroTitleLine1Id: "Melampaui Ruang.",
  heroTitleEmphasisEn: "Beyond Visibility.",
  heroTitleEmphasisId: "Melampaui Visibilitas.",
  heroSubtitleEn:
    "Since 1999, MING has been connecting brand with audiences through innovative OOH & DOOH",
  heroSubtitleId:
    "Sejak 1999, MING menghubungkan brand dengan audiens melalui inovasi OOH & DOOH",
  heroImage: "/assets/media/eco-the-roadside.webp",
  heroPrimaryCtaLabelEn: "Explore Our Story",
  heroPrimaryCtaLabelId: "Jelajahi Cerita Kami",
  heroPrimaryCtaHref: "#who-we-are",
  heroSecondaryCtaLabelEn: "Discover Our Solutions",
  heroSecondaryCtaLabelId: "Temukan Solusi Kami",
  heroSecondaryCtaHref: "/our-solution",
  whoEyebrowEn: "Who We Are",
  whoEyebrowId: "Tentang Kami",
  whoTitleLine1En: "A Growing",
  whoTitleLine1Id: "Kehadiran yang",
  whoTitleEmphasisEn: "Presence Across",
  whoTitleEmphasisId: "Terus Tumbuh di",
  whoTitleLine2En: "Indonesia.",
  whoTitleLine2Id: "Indonesia.",
  whoBodyEn: [
    "Every campaign starts with a goal. Maybe you want more people to recognize your brand, introduce a new product, reach shoppers near retail destinations or create an experience people will remember.",
    "MING Promotion brings together five advertising ecosystems to help you find the right approach.",
    "From static and digital out-of-home advertising to mobile media, experiential marketing and audience insights, our solutions are designed to support different campaign objectives, locations and audience environments.",
    "Explore each solution to discover how your brand can connect with people beyond traditional advertising channels.",
  ].join("\n\n"),
  whoBodyId: [
    "Setiap kampanye dimulai dari sebuah tujuan. Mungkin Anda ingin lebih banyak orang mengenal brand Anda, memperkenalkan produk baru, menjangkau pembeli di sekitar area ritel, atau menciptakan pengalaman yang tak terlupakan.",
    "MING Promotion menghadirkan lima ekosistem periklanan untuk membantu Anda menemukan pendekatan yang paling tepat.",
    "Dari periklanan luar ruang statis dan digital hingga media bergerak, pemasaran eksperiensial, serta wawasan audiens, solusi kami dirancang untuk mendukung berbagai tujuan kampanye, lokasi, dan lingkungan audiens.",
    "Jelajahi setiap solusi untuk menemukan bagaimana brand Anda dapat terhubung dengan audiens melampaui kanal periklanan tradisional.",
  ].join("\n\n"),
  whoImage: "/assets/media/about-who-we-are.webp",
  journeyEyebrowEn: "THE JOURNEY",
  journeyEyebrowId: "PERJALANAN KAMI",
  journeyTitleLine1En: "Key Milestones That Moved Us",
  journeyTitleLine1Id: "Pencapaian Utama yang Menggerakkan Kami",
  journeyTitleEmphasisEn: "Forward.",
  journeyTitleEmphasisId: "Maju.",
  journeyDescriptionEn:
    "From our first steps to today, here are the key milestones that have shaped MING Promotion into what it is now.",
  journeyDescriptionId:
    "Dari langkah pertama hingga hari ini, berikut pencapaian penting yang membentuk MING Promotion hingga saat ini.",
  careerEyebrowEn: "CAREER AT MING",
  careerEyebrowId: "KARIR DI MING",
  careerTitleLine1En: "Build Your Career with",
  careerTitleLine1Id: "Bangun Karirmu Bersama",
  careerTitleEmphasisEn: "MING Promotion.",
  careerTitleEmphasisId: "MING Promotion.",
  careerDescriptionEn:
    "Be part of a team that turns ideas into impactful advertising experiences across Indonesia. Grow, collaborate and create real impact together with us.",
  careerDescriptionId:
    "Jadilah bagian dari tim yang mengubah ide menjadi pengalaman periklanan berdampak di seluruh Indonesia. Tumbuh, berkolaborasi, dan ciptakan dampak nyata bersama kami.",
  careerImage: "/assets/media/about-career-banner.webp",
  careerOpeningsTitleEn: "Current Openings",
  careerOpeningsTitleId: "Lowongan Tersedia",
  seoTitleEn: "About Us | MING Promotion",
  seoTitleId: "Tentang Kami | MING Promotion",
  seoDescriptionEn:
    "Since 1999, MING Media Promotion has been connecting brands with audiences across Indonesia through innovative OOH, DOOH, mobile LED, and experiential media.",
  seoDescriptionId:
    "Sejak 1999, MING Media Promotion menghubungkan brand dengan audiens di seluruh Indonesia melalui media OOH, DOOH, Mobile LED, dan aktivasi brand.",
};

export const aboutMilestoneDefaults: AboutMilestoneInput[] = [
  {
    year: "1999",
    imageUrl: "/assets/media/milestones/neon-box.webp",
    descriptionEn: "MING Promotion was established as an advertising media contractor.",
    descriptionId: "MING Promotion berdiri sebagai kontraktor media periklanan.",
    isLatest: false,
  },
  {
    year: "2003",
    imageUrl: "/assets/media/milestones/mall-branding.webp",
    descriptionEn: "Entered the mall advertising space, starting at Mangga Dua Mall.",
    descriptionId: "Memasuki ruang iklan pusat perbelanjaan, dimulai dari Mangga Dua Mall.",
    isLatest: false,
  },
  {
    year: "2008",
    imageUrl: "/assets/media/about-timeline/jpo-banner-static.webp",
    descriptionEn: "Expanded into outdoor advertising, reaching more urban audiences.",
    descriptionId:
      "Memperluas ke periklanan luar ruang untuk menjangkau lebih banyak audiens perkotaan.",
    isLatest: false,
  },
  {
    year: "2016",
    imageUrl: "/assets/media/about-timeline/led-roadside.webp",
    descriptionEn:
      "Achieved ISO 9001:2015 certification, strengthening our quality management.",
    descriptionId: "Meraih sertifikasi ISO 9001:2015 untuk memperkuat manajemen mutu kami.",
    isLatest: false,
  },
  {
    year: "2018",
    imageUrl: "/assets/media/about-timeline/mobile-led.webp",
    descriptionEn:
      "Introduced Mobile LED advertising, bringing greater campaign flexibility.",
    descriptionId:
      "Memperkenalkan iklan Mobile LED yang menghadirkan fleksibilitas kampanye lebih tinggi.",
    isLatest: false,
  },
  {
    year: "2024",
    imageUrl: "/assets/media/about-timeline/mobile-showcase.webp",
    descriptionEn:
      "Celebrated 25 years of MING Promotion, a journey of people, partnerships, and innovation.",
    descriptionId:
      "Merayakan 25 tahun MING Promotion: perjalanan kolaborasi, kemitraan, dan inovasi.",
    isLatest: false,
  },
  {
    year: "2025",
    imageUrl: "/assets/media/about-timeline/mobile-transformer.webp",
    descriptionEn:
      "Expanded experiential possibilities with Mobile LED Transformers and interactive brand activations.",
    descriptionId:
      "Memperluas pengalaman brand lewat Mobile LED Transformers dan aktivasi interaktif.",
    isLatest: false,
  },
  {
    year: "2026",
    imageUrl: "/assets/media/about-timeline/mobile-stage.webp",
    descriptionEn:
      "Advancing audience measurement and data-informed media solutions for a smarter advertising era.",
    descriptionId:
      "Mengembangkan pengukuran audiens dan solusi media berbasis data untuk era periklanan yang lebih cerdas.",
    isLatest: true,
  },
];

export const aboutJobOpeningDefaults: AboutJobOpeningInput[] = [
  {
    titleEn: "Account Executive",
    titleId: "Account Executive",
    departmentEn: "Marketing",
    departmentId: "Pemasaran",
    cardStyle: "image",
    coverImage: "/assets/media/about-timeline/led-roadside.webp",
    descriptionEn:
      "Build strong client relationships, develop campaign solutions, and drive new business opportunities.",
    descriptionId:
      "Membangun hubungan klien yang kuat, mengembangkan solusi kampanye, dan mendorong peluang bisnis baru.",
    highlightsEn: "",
    highlightsId: "",
    location: "Jakarta",
    employmentType: "Full-time",
    experience: "1-3 years",
    applyHref: "/contact",
    isActive: true,
  },
  {
    titleEn: "Market Business Analyst",
    titleId: "Market Business Analyst",
    departmentEn: "Data & Insight",
    departmentId: "Data & Insight",
    cardStyle: "highlight",
    coverImage: "/assets/media/about-timeline/mobile-showcase.webp",
    descriptionEn:
      "Turn data into insights to support business decisions, market opportunities and media performance.",
    descriptionId:
      "Mengubah data menjadi insight untuk mendukung keputusan bisnis, peluang pasar, dan performa media.",
    highlightsEn: [
      "Work with real campaign & audience data",
      "Collaborate across sales, marketing and operation",
      "Grow your analytical and strategic skills",
    ].join("\n"),
    highlightsId: [
      "Bekerja dengan data kampanye & audiens nyata",
      "Berkolaborasi lintas tim sales, marketing, dan operasional",
      "Kembangkan kemampuan analitis dan strategis Anda",
    ].join("\n"),
    location: "Jakarta",
    employmentType: "Full-time",
    experience: "1-3 years",
    applyHref: "/contact",
    isActive: true,
  },
  {
    titleEn: "Creative Designer",
    titleId: "Creative Designer",
    departmentEn: "Creative",
    departmentId: "Kreatif",
    cardStyle: "image",
    coverImage: "/assets/media/about-timeline/adsman.webp",
    descriptionEn:
      "Develop engaging visual concepts and design assets for various advertising campaigns (OOH, DOOH, and digital).",
    descriptionId:
      "Mengembangkan konsep visual menarik dan aset desain untuk berbagai kampanye iklan (OOH, DOOH, dan digital).",
    highlightsEn: "",
    highlightsId: "",
    location: "Jakarta",
    employmentType: "Full-time",
    experience: "1-3 years",
    applyHref: "/contact",
    isActive: true,
  },
];
