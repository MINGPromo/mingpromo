import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const SOLUTION_TEMPLATES = {
  "the-inside": {
    benefits: [
      {
        titleEn: "Captive Indoor Dwell Time",
        titleId: "Waktu Tatap Dalam Ruangan Tinggi",
        descriptionEn: "Reach shoppers and professionals while they walk, queue, and dine inside premium malls and office towers.",
        descriptionId: "Jangkau pengunjung dan profesional saat berjalan, mengantre, dan bersantap di mal dan gedung perkantoran premium.",
      },
      {
        titleEn: "Close-Range Visual Clarity",
        titleId: "Kejelasan Visual Jarak Dekat",
        descriptionEn: "Fine-pitch LED and backlit displays deliver crisp brand storytelling at eye level.",
        descriptionId: "Layar LED fine-pitch dan display backlit menghadirkan cerita brand yang tajam setinggi pandangan mata.",
      },
      {
        titleEn: "Point-of-Purchase Proximity",
        titleId: "Dekat dengan Titik Pembelian",
        descriptionEn: "Influence purchase decisions minutes before audiences enter retail stores and flagships.",
        descriptionId: "Memengaruhi keputusan pembelian beberapa menit sebelum audiens memasuki gerai ritel dan toko flagship.",
      },
      {
        titleEn: "Curated Premium Environments",
        titleId: "Lingkungan Premium Terkurasi",
        descriptionEn: "Align your brand with lifestyle destinations, business districts, and transit hubs.",
        descriptionId: "Selaraskan brand Anda dengan destinasi gaya hidup, kawasan bisnis, dan pusat transit.",
      },
      {
        titleEn: "Flexible Daypart Scheduling",
        titleId: "Penjadwalan Jam Tayang Fleksibel",
        descriptionEn: "Rotate creatives by lunch rush, weekend crowd, or seasonal mall activations.",
        descriptionId: "Putar materi kreatif sesuai jam makan siang, keramaian akhir pekan, atau aktivasi musiman mal.",
      },
    ],
    filters: [
      { key: "digital", labelEn: "Digital LED", labelId: "LED Digital" },
      { key: "atrium", labelEn: "Atrium & Mall", labelId: "Atrium & Mal" },
      { key: "office", labelEn: "Office & Transit", labelId: "Perkantoran & Transit" },
    ],
    products: [
      {
        matchName: "Atrium LED Advertising",
        slug: "atrium-led",
        nameEn: "Atrium LED Advertising",
        nameId: "Iklan LED Atrium",
        imageUrl: "/assets/media/eco-the-inside.webp",
        imageAltEn: "Atrium LED Advertising inside premium shopping mall",
        imageAltId: "Iklan LED Atrium di dalam pusat perbelanjaan premium",
        tagLabelEn: "Digital / Mall",
        tagLabelId: "Digital / Mal",
        filterKeys: "digital atrium",
        detailTitleEn: "Own Attention Inside Jakarta's Most Visited Atriums",
        detailTitleId: "Kuasai Perhatian di Dalam Atrium Paling Ramai di Jakarta",
        detailDescriptionEn: "HIGH-IMPACT INDOOR DIGITAL SCREENS POSITIONED AT CENTRAL MALL ATRIUMS AND ESCALATOR CORRIDORS",
        detailDescriptionId: "LAYAR DIGITAL INDOOR BERDAMPAK TINGGI DI ATRIUM UTAMA MAL DAN KORIDOR ESKALATOR",
        detailBodyEn: "Indoor audiences move slower and notice more. Our Atrium LED network places your campaign in multi-level sightlines where shoppers gather, dine, and browse.",
        detailBodyId: "Audiens di dalam ruangan bergerak lebih santai dan lebih memperhatikan sekitar. Jaringan LED Atrium kami menempatkan kampanye Anda di jalur pandang bertingkat tempat pengunjung berkumpul dan berbelanja.",
      },
      {
        matchName: "Office Lobby Digital Network",
        slug: "office-lobby-digital",
        nameEn: "Office Lobby Digital Network",
        nameId: "Jaringan Digital Lobi Kantor",
        imageUrl: "/assets/media/eco-the-inside.webp",
        imageAltEn: "Digital screens in Grade-A office building lobbies",
        imageAltId: "Layar digital di lobi gedung perkantoran Grade-A",
        tagLabelEn: "Digital / Office",
        tagLabelId: "Digital / Kantor",
        filterKeys: "digital office",
        detailTitleEn: "Connect With Decision Makers During Every Workday",
        detailTitleId: "Terhubung dengan Pengambil Keputusan Setiap Hari Kerja",
        detailDescriptionEn: "PORTRAIT AND LOBBY DIGITAL DISPLAYS REACHING CORPORATE PROFESSIONALS IN CBD TOWERS",
        detailDescriptionId: "DISPLAY DIGITAL LOBI DAN PORTRAIT MENJANGKAU PROFESIONAL KORPORAT DI MENARA CBD",
        detailBodyEn: "Capture recurring daily impressions from executives and professionals across Sudirman, Thamrin, Kuningan, and SCBD office lobbies.",
        detailBodyId: "Raih impresi harian berulang dari para eksekutif dan profesional di lobi perkantoran Sudirman, Thamrin, Kuningan, dan SCBD.",
      },
    ],
  },
  "the-roadside": {
    benefits: [
      {
        titleEn: "24/7 Landmark Visibility",
        titleId: "Visibilitas Landmark 24/7",
        descriptionEn: "Command uninterrupted attention along Indonesia's busiest arterial roads and highway intersections.",
        descriptionId: "Kuasai perhatian tanpa henti di sepanjang jalan arteri dan persimpangan tol tersibuk di Indonesia.",
      },
      {
        titleEn: "Monumental Scale",
        titleId: "Skala Monumental",
        descriptionEn: "Large-format static and LED billboards build immediate brand stature and mass awareness.",
        descriptionId: "Billboard statis dan LED berformat besar langsung membangun wibawa brand dan awareness massal.",
      },
      {
        titleEn: "Prime Commuter Corridors",
        titleId: "Koridor Komuter Utama",
        descriptionEn: "Strategic placements at CBD gateways, toll exits, and high-dwell traffic junctions.",
        descriptionId: "Penempatan strategis di gerbang CBD, pintu keluar tol, dan persimpangan lalu lintas padat.",
      },
      {
        titleEn: "Dynamic DOOH Scheduling",
        titleId: "Penjadwalan DOOH Dinamis",
        descriptionEn: "Update digital billboard creatives rapidly for launches, countdowns, and real-time promos.",
        descriptionId: "Perbarui materi billboard digital dengan cepat untuk peluncuran, hitung mundur, dan promo real-time.",
      },
      {
        titleEn: "Nationwide Coverage",
        titleId: "Jangkauan Nasional",
        descriptionEn: "Consistent outdoor presence across Greater Jakarta, Bandung, Surabaya, Medan, and Bali.",
        descriptionId: "Kehadiran luar ruang yang konsisten di Jabodetabek, Bandung, Surabaya, Medan, dan Bali.",
      },
    ],
    filters: [
      { key: "dooh", labelEn: "Digital Billboard (DOOH)", labelId: "Billboard Digital (DOOH)" },
      { key: "static", labelEn: "Static Billboard", labelId: "Billboard Statis" },
      { key: "cbd", labelEn: "CBD & Highway", labelId: "CBD & Tol" },
    ],
    products: [
      {
        matchName: "Roadside Digital LED",
        slug: "roadside-digital-led",
        nameEn: "Roadside Digital LED",
        nameId: "LED Digital Tepi Jalan",
        imageUrl: "/assets/media/eco-the-roadside.webp",
        imageAltEn: "Large roadside digital LED billboard at city intersection",
        imageAltId: "Billboard LED digital tepi jalan besar di persimpangan kota",
        tagLabelEn: "DOOH / CBD",
        tagLabelId: "DOOH / CBD",
        filterKeys: "dooh cbd",
        detailTitleEn: "High-Brightness Roadside LED Built for Peak City Traffic",
        detailTitleId: "LED Tepi Jalan Kecerahan Tinggi untuk Lalu Lintas Kota Padat",
        detailDescriptionEn: "ICONIC OUTDOOR DIGITAL BILLBOARDS AT PRIME INTERSECTIONS AND EXPRESSWAY CORRIDORS",
        detailDescriptionId: "BILLBOARD DIGITAL LUAR RUANG IKONIK DI PERSIMPANGAN UTAMA DAN KORIDOR JALAN RAYA",
        detailBodyEn: "Deliver vivid motion campaigns day and night on prime roadside LED screens engineered for maximum legibility at commuter speeds.",
        detailBodyId: "Hadirkan kampanye gerak yang tajam siang dan malam di layar LED tepi jalan utama yang dirancang untuk keterbacaan maksimal.",
      },
      {
        matchName: "Static Roadside Billboard",
        slug: "static-roadside-billboard",
        nameEn: "Static Roadside Billboard",
        nameId: "Billboard Statis Tepi Jalan",
        imageUrl: "/assets/media/eco-the-roadside.webp",
        imageAltEn: "Static roadside billboard along highway corridor",
        imageAltId: "Billboard statis tepi jalan di sepanjang koridor tol",
        tagLabelEn: "Static / Highway",
        tagLabelId: "Statis / Tol",
        filterKeys: "static cbd",
        detailTitleEn: "100% Share of Voice on Iconic City Skylines",
        detailTitleId: "100% Share of Voice di Titik Ikonik Kota",
        detailDescriptionEn: "DEDICATED LARGE-FORMAT STATIC BILLBOARDS FOR UNINTERRUPTED LONG-TERM BRAND OWNERSHIP",
        detailDescriptionId: "BILLBOARD STATIS FORMAT BESAR KHUSUS UNTUK KEPEMILIKAN BRAND JANGKA PANJANG",
        detailBodyEn: "Own the skyline exclusively with zero slot rotation. Ideal for flagship brand positioning and sustained city-wide recall.",
        detailBodyId: "Kuasai titik strategis secara eksklusif tanpa rotasi slot. Ideal untuk positioning brand utama dan daya ingat jangka panjang.",
      },
    ],
  },
  "the-experience": {
    benefits: [
      {
        titleEn: "Two-Way Brand Interaction",
        titleId: "Interaksi Brand Dua Arah",
        descriptionEn: "Turn passive viewers into active participants through hands-on installations and pop-ups.",
        descriptionId: "Ubah penonton pasif menjadi partisipan aktif melalui instalasi interaktif dan pop-up.",
      },
      {
        titleEn: "Shareable Social Moments",
        titleId: "Momen Sosial yang Mudah Dibagikan",
        descriptionEn: "Design photogenic physical spaces that naturally spark organic user-generated content.",
        descriptionId: "Rancang ruang fisik yang fotogenik untuk memicu konten organik dari pengunjung secara alami.",
      },
      {
        titleEn: "End-to-End Production",
        titleId: "Produksi Menyeluruh",
        descriptionEn: "From 3D booth fabrication and permits to on-site crew and crowd management.",
        descriptionId: "Mulai dari fabrikasi booth 3D dan perizinan hingga kru lapangan dan pengelolaan keramaian.",
      },
      {
        titleEn: "Multi-Sensory Storytelling",
        titleId: "Cerita Brand Multi-Sensori",
        descriptionEn: "Combine lighting, audio, AR/LED screens, and product sampling in one cohesive footprint.",
        descriptionId: "Padukan pencahayaan, audio, layar AR/LED, dan sampling produk dalam satu pengalaman terpadu.",
      },
      {
        titleEn: "Measurable Lead Capture",
        titleId: "Perekaman Prospek Terukur",
        descriptionEn: "Integrate QR journeys, RFID check-ins, and instant redemption tracking on site.",
        descriptionId: "Integrasikan alur QR, check-in RFID, dan pelacakan penukaran langsung di lokasi.",
      },
    ],
    filters: [
      { key: "activation", labelEn: "Brand Activation", labelId: "Aktivasi Brand" },
      { key: "popup", labelEn: "Pop-Up & Booth", labelId: "Pop-Up & Booth" },
      { key: "interactive", labelEn: "Interactive Tech", labelId: "Teknologi Interaktif" },
    ],
    products: [
      {
        matchName: "Pop-Up Brand Activation",
        slug: "popup-brand-activation",
        nameEn: "Pop-Up Brand Activation",
        nameId: "Aktivasi Brand Pop-Up",
        imageUrl: "/assets/media/eco-the-experience.webp",
        imageAltEn: "Experiential pop-up brand activation booth",
        imageAltId: "Booth aktivasi brand pop-up eksperiensial",
        tagLabelEn: "Activation / Pop-Up",
        tagLabelId: "Aktivasi / Pop-Up",
        filterKeys: "activation popup",
        detailTitleEn: "Immersive Pop-Up Spaces That People Remember",
        detailTitleId: "Ruang Pop-Up Imersif yang Selalu Diingat",
        detailDescriptionEn: "CUSTOM-BUILT EXPERIENTIAL PAVILIONS AND INTERACTIVE ROADSHOW BOOTHS IN HIGH-FOOTFALL VENUES",
        detailDescriptionId: "PAVILIUN EKSPERIENSI KUSTOM DAN BOOTH ROADSHOW INTERAKTIF DI LOKASI RAMAI PENGUNJUNG",
        detailBodyEn: "Bring your brand world to life in malls, festivals, and public plazas with bespoke architectural installations built for engagement.",
        detailBodyId: "Hadirkan dunia brand Anda secara nyata di mal, festival, dan ruang publik dengan instalasi arsitektural khusus untuk engagement.",
      },
      {
        matchName: "Interactive LED Installation",
        slug: "interactive-led-installation",
        nameEn: "Interactive LED Installation",
        nameId: "Instalasi LED Interaktif",
        imageUrl: "/assets/media/eco-the-experience.webp",
        imageAltEn: "Interactive motion-sensor LED installation",
        imageAltId: "Instalasi LED interaktif dengan sensor gerak",
        tagLabelEn: "Interactive / Tech",
        tagLabelId: "Interaktif / Teknologi",
        filterKeys: "interactive activation",
        detailTitleEn: "Responsive Screens That React to Every Visitor",
        detailTitleId: "Layar Responsif yang Bereaksi terhadap Setiap Pengunjung",
        detailDescriptionEn: "MOTION-TRIGGERED LED WALLS, GAMIFIED EXPERIENCES, AND LIVE SOCIAL INTEGRATIONS",
        detailDescriptionId: "DINDING LED SENSOR GERAK, PENGALAMAN GAMIFIKASI, DAN INTEGRASI SOSIAL LANGSUNG",
        detailBodyEn: "Blend physical presence with real-time digital interaction so audiences stay longer, play, and share your brand story.",
        detailBodyId: "Padukan kehadiran fisik dengan interaksi digital real-time agar audiens betah lebih lama, bermain, dan membagikan cerita brand Anda.",
      },
    ],
  },
  "the-brain": {
    benefits: [
      {
        titleEn: "Real-World Attribution",
        titleId: "Atribusi Dunia Nyata",
        descriptionEn: "Connect outdoor exposure to store visits, mobile engagement, and campaign lift.",
        descriptionId: "Hubungkan paparan luar ruang dengan kunjungan toko, interaksi mobile, dan peningkatan kampanye.",
      },
      {
        titleEn: "Audience Movement Heatmaps",
        titleId: "Peta Pergerakan Audiens",
        descriptionEn: "Select media locations using aggregated mobility patterns and hourly traffic density.",
        descriptionId: "Pilih lokasi media menggunakan pola mobilitas teragregasi dan kepadatan lalu lintas per jam.",
      },
      {
        titleEn: "Live Campaign Telemetry",
        titleId: "Telemetri Kampanye Langsung",
        descriptionEn: "Monitor proof-of-play, GPS fleet routes, and screen uptime from one unified dashboard.",
        descriptionId: "Pantau bukti tayang, rute GPS armada, dan waktu aktif layar dari satu dashboard terpadu.",
      },
      {
        titleEn: "AI-Assisted Route Planning",
        titleId: "Perencanaan Rute Berbasis AI",
        descriptionEn: "Optimize Mobile LED schedules around target demographics, weather, and peak hours.",
        descriptionId: "Optimalkan jadwal Mobile LED berdasarkan demografi target, cuaca, dan jam sibuk.",
      },
      {
        titleEn: "Transparent Post-Campaign Reports",
        titleId: "Laporan Pasca-Kampanye Transparan",
        descriptionEn: "Receive verifiable impression estimates and executive-ready performance summaries.",
        descriptionId: "Dapatkan estimasi impresi terverifikasi dan ringkasan performa siap presentasi.",
      },
    ],
    filters: [
      { key: "analytics", labelEn: "Audience Analytics", labelId: "Analitik Audiens" },
      { key: "measurement", labelEn: "Measurement", labelId: "Pengukuran" },
      { key: "dashboard", labelEn: "Live Dashboard", labelId: "Dashboard Langsung" },
    ],
    products: [
      {
        matchName: "AI Audience Intelligence",
        slug: "ai-audience-intelligence",
        nameEn: "AI Audience Intelligence",
        nameId: "Kecerdasan Audiens AI",
        imageUrl: "/assets/media/eco-the-brain.webp",
        imageAltEn: "AI Audience Intelligence outdoor media planning platform",
        imageAltId: "Platform perencanaan media luar ruang AI Audience Intelligence",
        tagLabelEn: "Analytics / AI",
        tagLabelId: "Analitik / AI",
        filterKeys: "analytics",
        detailTitleEn: "Plan Every OOH Placement With Verified Mobility Data",
        detailTitleId: "Rencanakan Setiap Titik OOH dengan Data Mobilitas Terverifikasi",
        detailDescriptionEn: "DATA-DRIVEN AUDIENCE SEGMENTATION AND CORRIDOR SCORING FOR SMARTER MEDIA BUYING",
        detailDescriptionId: "SEGMENTASI AUDIENS BERBASIS DATA DAN SKORING KORIDOR UNTUK PEMBELIAN MEDIA LEBIH CERDAS",
        detailBodyEn: "Stop guessing which corridors perform best. Combine commuter flow, POI affinity, and demographic signals before launching.",
        detailBodyId: "Berhenti menebak koridor mana yang paling efektif. Gabungkan arus komuter, afinitas POI, dan sinyal demografis sebelum peluncuran.",
      },
      {
        matchName: "Campaign Measurement",
        slug: "campaign-measurement",
        nameEn: "Campaign Measurement",
        nameId: "Pengukuran Kampanye",
        imageUrl: "/assets/media/eco-the-brain.webp",
        imageAltEn: "Outdoor campaign measurement and impression analytics",
        imageAltId: "Pengukuran kampanye luar ruang dan analitik impresi",
        tagLabelEn: "Measurement",
        tagLabelId: "Pengukuran",
        filterKeys: "measurement",
        detailTitleEn: "Prove Outdoor Impact With Clear Performance Metrics",
        detailTitleId: "Buktikan Dampak Luar Ruang dengan Metrik Performa Jelas",
        detailDescriptionEn: "REACH, FREQUENCY, DWELL TIME, AND FOOTFALL LIFT REPORTING ACROSS EVERY MEDIA FORMAT",
        detailDescriptionId: "PELAPORAN JANGKAUAN, FREKUENSI, WAKTU TATAP, DAN KENAIKAN KUNJUNGAN DI SETIAP FORMAT MEDIA",
        detailBodyEn: "Translate physical street visibility into boardroom-ready KPIs comparable to your digital media channels.",
        detailBodyId: "Terjemahkan visibilitas jalanan fisik menjadi KPI siap rapat yang sebanding dengan kanal media digital Anda.",
      },
      {
        matchName: "Live Performance Dashboard",
        slug: "live-performance-dashboard",
        nameEn: "Live Performance Dashboard",
        nameId: "Dashboard Performa Langsung",
        imageUrl: "/assets/media/eco-the-brain.webp",
        imageAltEn: "Live OOH performance monitoring dashboard",
        imageAltId: "Dashboard pemantauan performa OOH secara langsung",
        tagLabelEn: "Live Dashboard",
        tagLabelId: "Dashboard Langsung",
        filterKeys: "dashboard",
        detailTitleEn: "Real-Time Visibility Into Every Active Screen and Route",
        detailTitleId: "Visibilitas Real-Time ke Setiap Layar dan Rute Aktif",
        detailDescriptionEn: "LIVE GPS TRACKING, PROOF-OF-PLAY LOGS, AND AUTOMATED CAMPAIGN ALERTS IN ONE PORTAL",
        detailDescriptionId: "PELACAKAN GPS LANGSUNG, LOG BUKTI TAYANG, DAN NOTIFIKASI KAMPANYE OTOMATIS DALAM SATU PORTAL",
        detailBodyEn: "Track where your Mobile LED fleet is right now and verify every DOOH play count without waiting for end-of-month recaps.",
        detailBodyId: "Pantau posisi armada Mobile LED Anda saat ini dan verifikasi setiap tayangan DOOH tanpa menunggu rekap akhir bulan.",
      },
    ],
  },
};

function buildDefaultProductFields(product, badgeText) {
  return {
    heroPrimaryCtaLabelEn: `PLAN MY ${product.nameEn.toUpperCase()} CAMPAIGN`,
    heroPrimaryCtaLabelId: `RENCANAKAN KAMPANYE ${product.nameId.toUpperCase()}`,
    heroPrimaryCtaHref: "#contact",
    heroSecondaryCtaLabelEn: "SEE HOW IT WORKS",
    heroSecondaryCtaLabelId: "LIHAT CARA KERJANYA",
    heroSecondaryCtaHref: "#gallery",
    valueBarTextEn: "Not sure which setup fits your goal and budget? Tell us your target cities and dates. We'll recommend the most efficient plan.",
    valueBarTextId: "Belum yakin setup mana yang sesuai tujuan dan anggaran Anda? Beri tahu kota target dan tanggalnya. Kami akan rekomendasikan rencana paling efisien.",
    valueBarCtaLabelEn: "Talk With Us",
    valueBarCtaLabelId: "Hubungi Kami",
    valueBarCtaHref: "#contact",
    showcaseTitleEn: `Meet ${product.nameEn}`,
    showcaseTitleId: `Kenali ${product.nameId}`,
    showcaseDescriptionEn: `${badgeText} Built for High-Impact Visibility`,
    showcaseDescriptionId: `${badgeText} Dirancang untuk Visibilitas Berdampak Tinggi`,
    showcaseMetaTitleEn: "Built for Real-World Attention",
    showcaseMetaTitleId: "Dirancang untuk Perhatian Dunia Nyata",
    showcaseMetaDescEn: "Engineered for daylight clarity, strategic placement, and reliable campaign execution across Indonesia.",
    showcaseMetaDescId: "Dirancang untuk kejernihan siang hari, penempatan strategis, dan eksekusi kampanye yang andal di seluruh Indonesia.",
    worksTitleEn: "Real Campaigns. Proven Brand Stories.",
    worksTitleId: "Kampanye Nyata. Cerita Brand Terbukti.",
    worksDescriptionEn: `Explore how brands deploy ${product.nameEn} to capture attention in high-density environments.`,
    worksDescriptionId: `Lihat bagaimana brand memanfaatkan ${product.nameId} untuk menarik perhatian di lokasi padat.`,
    guidesTitleEn: `${product.nameEn} Guides & Insights`,
    guidesTitleId: `Panduan & Insight ${product.nameId}`,
    guidesDescriptionEn: "Read for detail insight",
    guidesDescriptionId: "Baca untuk wawasan mendalam",
    ctaBadgeEn: badgeText,
    ctaBadgeId: badgeText,
    ctaTitleEn: "Your city,",
    ctaTitleId: "Kota Anda,",
    ctaEmphasisEn: "our stage.",
    ctaEmphasisId: "panggung kami.",
    ctaDescriptionEn: "Tell us about your brand and campaign goals - our team will put together the best mix of OOH, DOOH, and mobile ads to reach them.",
    ctaDescriptionId: "Beri tahu kami tentang brand dan tujuan kampanye Anda - tim kami akan menyusun kombinasi terbaik OOH, DOOH, dan iklan mobile untuk mencapainya.",
    ctaButtonLabelEn: "Request a Proposal >",
    ctaButtonLabelId: "Minta Proposal >",
    ctaButtonHref: "/#contact",
  };
}

async function main() {
  for (const [slug, template] of Object.entries(SOLUTION_TEMPLATES)) {
    const page = await prisma.solutionPage.findUnique({
      where: { slug },
      include: {
        benefits: { orderBy: { order: "asc" } },
        filters: { orderBy: { order: "asc" } },
        products: {
          orderBy: { order: "asc" },
          include: { gallery: true, features: true, locations: true },
        },
      },
    });

    if (!page) {
      console.log(`Skipping missing solution page: ${slug}`);
      continue;
    }

    // 1. Ensure uniform 5 benefits
    if (page.benefits.length < 5) {
      await prisma.solutionBenefit.deleteMany({ where: { solutionPageId: page.id } });
      for (let i = 0; i < template.benefits.length; i += 1) {
        await prisma.solutionBenefit.create({
          data: {
            solutionPageId: page.id,
            ...template.benefits[i],
            order: i,
          },
        });
      }
    }

    // 2. Ensure filters exist
    if (page.filters.length === 0) {
      for (let i = 0; i < template.filters.length; i += 1) {
        await prisma.solutionFilter.create({
          data: {
            solutionPageId: page.id,
            ...template.filters[i],
            order: i,
          },
        });
      }
    }

    // 3. Ensure products have slugs, templateVariant: "movement", and 8-section defaults
    for (let i = 0; i < template.products.length; i += 1) {
      const tplProd = template.products[i];
      const existing = page.products.find(
        (p) => p.slug === tplProd.slug || p.nameEn.toLowerCase() === tplProd.matchName.toLowerCase()
      );

      const defaultFields = buildDefaultProductFields(tplProd, page.badgeText || slug.toUpperCase());

      let productId;
      if (existing) {
        const updated = await prisma.solutionProduct.update({
          where: { id: existing.id },
          data: {
            slug: existing.slug || tplProd.slug,
            templateVariant: "movement",
            filterKeys: existing.filterKeys || tplProd.filterKeys,
            detailTitleEn: existing.detailTitleEn || tplProd.detailTitleEn,
            detailTitleId: existing.detailTitleId || tplProd.detailTitleId,
            detailDescriptionEn: existing.detailDescriptionEn || tplProd.detailDescriptionEn,
            detailDescriptionId: existing.detailDescriptionId || tplProd.detailDescriptionId,
            detailBodyEn: existing.detailBodyEn || tplProd.detailBodyEn,
            detailBodyId: existing.detailBodyId || tplProd.detailBodyId,
            detailHeroImage: existing.detailHeroImage || existing.imageUrl || tplProd.imageUrl,
            heroPrimaryCtaLabelEn: existing.heroPrimaryCtaLabelEn || defaultFields.heroPrimaryCtaLabelEn,
            heroPrimaryCtaLabelId: existing.heroPrimaryCtaLabelId || defaultFields.heroPrimaryCtaLabelId,
            heroPrimaryCtaHref: existing.heroPrimaryCtaHref || defaultFields.heroPrimaryCtaHref,
            heroSecondaryCtaLabelEn: existing.heroSecondaryCtaLabelEn || defaultFields.heroSecondaryCtaLabelEn,
            heroSecondaryCtaLabelId: existing.heroSecondaryCtaLabelId || defaultFields.heroSecondaryCtaLabelId,
            heroSecondaryCtaHref: existing.heroSecondaryCtaHref || defaultFields.heroSecondaryCtaHref,
            valueBarTextEn: existing.valueBarTextEn || defaultFields.valueBarTextEn,
            valueBarTextId: existing.valueBarTextId || defaultFields.valueBarTextId,
            valueBarCtaLabelEn: existing.valueBarCtaLabelEn || defaultFields.valueBarCtaLabelEn,
            valueBarCtaLabelId: existing.valueBarCtaLabelId || defaultFields.valueBarCtaLabelId,
            valueBarCtaHref: existing.valueBarCtaHref || defaultFields.valueBarCtaHref,
            showcaseTitleEn: existing.showcaseTitleEn || defaultFields.showcaseTitleEn,
            showcaseTitleId: existing.showcaseTitleId || defaultFields.showcaseTitleId,
            showcaseDescriptionEn: existing.showcaseDescriptionEn || defaultFields.showcaseDescriptionEn,
            showcaseDescriptionId: existing.showcaseDescriptionId || defaultFields.showcaseDescriptionId,
            showcaseMetaTitleEn: existing.showcaseMetaTitleEn || defaultFields.showcaseMetaTitleEn,
            showcaseMetaTitleId: existing.showcaseMetaTitleId || defaultFields.showcaseMetaTitleId,
            showcaseMetaDescEn: existing.showcaseMetaDescEn || defaultFields.showcaseMetaDescEn,
            showcaseMetaDescId: existing.showcaseMetaDescId || defaultFields.showcaseMetaDescId,
            worksTitleEn: existing.worksTitleEn || defaultFields.worksTitleEn,
            worksTitleId: existing.worksTitleId || defaultFields.worksTitleId,
            worksDescriptionEn: existing.worksDescriptionEn || defaultFields.worksDescriptionEn,
            worksDescriptionId: existing.worksDescriptionId || defaultFields.worksDescriptionId,
            guidesTitleEn: existing.guidesTitleEn || defaultFields.guidesTitleEn,
            guidesTitleId: existing.guidesTitleId || defaultFields.guidesTitleId,
            guidesDescriptionEn: existing.guidesDescriptionEn || defaultFields.guidesDescriptionEn,
            guidesDescriptionId: existing.guidesDescriptionId || defaultFields.guidesDescriptionId,
            ctaBadgeEn: existing.ctaBadgeEn || defaultFields.ctaBadgeEn,
            ctaBadgeId: existing.ctaBadgeId || defaultFields.ctaBadgeId,
            ctaTitleEn: existing.ctaTitleEn || defaultFields.ctaTitleEn,
            ctaTitleId: existing.ctaTitleId || defaultFields.ctaTitleId,
            ctaEmphasisEn: existing.ctaEmphasisEn || defaultFields.ctaEmphasisEn,
            ctaEmphasisId: existing.ctaEmphasisId || defaultFields.ctaEmphasisId,
            ctaDescriptionEn: existing.ctaDescriptionEn || defaultFields.ctaDescriptionEn,
            ctaDescriptionId: existing.ctaDescriptionId || defaultFields.ctaDescriptionId,
            ctaButtonLabelEn: existing.ctaButtonLabelEn || defaultFields.ctaButtonLabelEn,
            ctaButtonLabelId: existing.ctaButtonLabelId || defaultFields.ctaButtonLabelId,
            ctaButtonHref: existing.ctaButtonHref || defaultFields.ctaButtonHref,
          },
        });
        productId = updated.id;
      } else {
        const created = await prisma.solutionProduct.create({
          data: {
            solutionPageId: page.id,
            slug: tplProd.slug,
            nameEn: tplProd.nameEn,
            nameId: tplProd.nameId,
            imageUrl: tplProd.imageUrl,
            imageAltEn: tplProd.imageAltEn,
            imageAltId: tplProd.imageAltId,
            tagLabelEn: tplProd.tagLabelEn,
            tagLabelId: tplProd.tagLabelId,
            filterKeys: tplProd.filterKeys,
            href: `/solutions/${slug}/${tplProd.slug}`,
            isActive: true,
            order: i,
            templateVariant: "movement",
            detailTitleEn: tplProd.detailTitleEn,
            detailTitleId: tplProd.detailTitleId,
            detailDescriptionEn: tplProd.detailDescriptionEn,
            detailDescriptionId: tplProd.detailDescriptionId,
            detailBodyEn: tplProd.detailBodyEn,
            detailBodyId: tplProd.detailBodyId,
            detailHeroImage: tplProd.imageUrl,
            ...defaultFields,
          },
        });
        productId = created.id;
      }

      // Ensure gallery, features (3 tabs), and city tags if empty
      const galleryCount = await prisma.solutionProductGallery.count({ where: { productId } });
      if (galleryCount === 0) {
        await prisma.solutionProductGallery.create({
          data: {
            productId,
            imageUrl: tplProd.imageUrl,
            altEn: tplProd.imageAltEn,
            altId: tplProd.imageAltId,
            order: 0,
          },
        });
      }

      const featureCount = await prisma.solutionProductFeature.count({ where: { productId } });
      if (featureCount === 0) {
        const tabs = [
          {
            key: "tab1",
            labelEn: "TAB 1",
            labelId: "TAB 1",
            titleEn: "HIGH-VISIBILITY PLACEMENT",
            titleId: "PENEMPATAN VISIBILITAS TINGGI",
            bodyEn: tplProd.detailBodyEn,
            bodyId: tplProd.detailBodyId,
          },
          {
            key: "tab2",
            labelEn: "TAB 2",
            labelId: "TAB 2",
            titleEn: "STRATEGIC AUDIENCE TARGETING",
            titleId: "PENARGETAN AUDIENS STRATEGIS",
            bodyEn: "Positioned in key commercial districts, commuter hubs, and lifestyle destinations for maximum brand recall.",
            bodyId: "Ditempatkan di kawasan komersial utama, pusat komuter, dan destinasi gaya hidup untuk daya ingat brand maksimal.",
          },
          {
            key: "tab3",
            labelEn: "TAB 3",
            labelId: "TAB 3",
            titleEn: "TURNKEY CAMPAIGN SUPPORT",
            titleId: "DUKUNGAN KAMPANYE MENYELURUH",
            bodyEn: "Handled end-to-end by MING Promotion from media planning and creative specs to proof-of-play reporting.",
            bodyId: "Ditangani menyeluruh oleh MING Promotion mulai dari perencanaan media dan spesifikasi kreatif hingga laporan bukti tayang.",
          },
        ];
        for (let t = 0; t < tabs.length; t += 1) {
          await prisma.solutionProductFeature.create({
            data: { productId, ...tabs[t], order: t },
          });
        }
      }

      const locCount = await prisma.solutionProductLocation.count({ where: { productId } });
      if (locCount === 0) {
        const cities = ["JAKARTA", "BANDUNG", "SURABAYA"];
        for (let c = 0; c < cities.length; c += 1) {
          await prisma.solutionProductLocation.create({
            data: { productId, labelEn: cities[c], labelId: cities[c], order: c },
          });
        }
      }
    }

    console.log(`Synced solution: ${slug}`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
