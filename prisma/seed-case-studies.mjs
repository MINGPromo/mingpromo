import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const movement = await prisma.solutionPage.findUnique({
    where: { slug: "the-movement" },
    include: { products: { include: { caseStudies: true } } },
  });

  if (!movement) {
    console.warn("SolutionPage 'the-movement' not found.");
    return;
  }

  const mobileLed = movement.products.find((p) => p.slug === "mobile-led");
  if (!mobileLed) {
    console.warn("Product 'mobile-led' not found.");
    return;
  }

  const seedRecords = [
    {
      slug: "tiktok-salingjaga",
      clientName: "TikTok Indonesia",
      titleEn: "TikTok #SalingJaga",
      titleId: "TikTok #SalingJaga",
      descriptionEn:
        "TikTok partnered with MING Promotion to bring its #SalingJaga campaign to the streets of Jakarta through Mobile LED advertising.",
      descriptionId:
        "TikTok bermitra dengan MING Promotion untuk membawa kampanye #SalingJaga ke jalanan Jakarta melalui iklan Mobile LED.",
      imageUrl: "/assets/solutions/the-movement/mobile-led.webp",
      href: "/solutions/the-movement/mobile-led/tiktok-salingjaga",
      location: "Jakarta",
      period: "4 Weeks",
      heroTitleEn: "BRAND MOMENT",
      heroTitleId: "MOMEN BRAND",
      heroEmphasisEn: "ACROSS THE CITY.",
      heroEmphasisId: "DI SELURUH KOTA.",
      heroPrimaryCtaLabelEn: "SIMILAR TO THIS? PLAN YOURS",
      heroPrimaryCtaLabelId: "RENCANAKAN KAMPANYE SERUPA",
      heroPrimaryCtaHref: "/#contact",
      heroSecondaryCtaLabelEn: "SEE MORE WORKS",
      heroSecondaryCtaLabelId: "LIHAT KARYA LAINNYA",
      heroSecondaryCtaHref: "/solutions/the-movement/mobile-led#works",
      storyTitleEn: "One clear objective. One visible idea.",
      storyTitleId: "Satu tujuan jelas. Satu ide yang terlihat nyata.",
      storyLeadEn:
        "A unified outdoor campaign built around high-impact visual presence and everyday commuter touchpoints.",
      storyLeadId:
        "Kampanye luar ruang terpadu yang dibangun di atas kehadiran visual kuat dan titik temu komuter sehari-hari.",
      challengeTitleEn: "SHOW UP IN THE EVERYDAY COMMUTE.",
      challengeTitleId: "HADIR DI RUTE PERJALANAN HARIAN.",
      challengeBodyEn:
        "Build campaign visibility across high-activity urban routes and put the #SalingJaga digital safety message in front of people during daily travel across Sudirman, Thamrin, Blok M, and Senopati.",
      challengeBodyId:
        "Membangun visibilitas kampanye di rute perkotaan beraktivitas tinggi dan menempatkan pesan keamanan digital #SalingJaga di hadapan audiens sepanjang Sudirman, Thamrin, Blok M, dan Senopati.",
      solutionTitleEn: "TURN THE ROUTE INTO A TOUCHPOINT.",
      solutionTitleId: "UBAH RUTE MENJADI TITIK TEMU BRAND.",
      solutionBodyEn:
        "Pair a prominent Mobile LED placement with bold, legible motion creative suited to the street-level viewing environment and peak-hour traffic schedule.",
      solutionBodyId:
        "Memadukan armada Mobile LED yang mencolok dengan materi video kreatif yang tegas dan mudah dibaca di jam sibuk perkotaan.",
      executionTitleEn: "Made to be seen.",
      executionTitleId: "Dirancang untuk terlihat.",
      executionDescEn:
        "The media placement, the creative adaptation, and the visual look that kept the campaign visible from the street.",
      executionDescId:
        "Penempatan media, adaptasi kreatif, dan tampilan visual yang menjaga kampanye tetap menonjol di jalanan.",
      executionImage1: "/assets/solutions/the-movement/mobile-led.webp",
      executionImage2: "/assets/media/insight/insight-mobile-led.webp",
      executionCaptionEn: "Locations, creative variations, or key moments across Greater Jakarta",
      executionCaptionId: "Lokasi, variasi kreatif, atau momen utama di Jabodetabek",
      outcomesTitleEn: "The Impact. In Numbers.",
      outcomesTitleId: "Dampak Kampanye. Dalam Angka.",
      outcomesDescEn:
        "Explore how this campaign performs through measurable reach, traffic exposure, and multi-channel engagement.",
      outcomesDescId:
        "Lihat bagaimana kampanye ini bekerja melalui jangkauan terukur, eksposur lalu lintas, dan keterlibatan lintas kanal.",
      metric1Value: "1.24M",
      metric1LabelEn: "Estimated Impressions",
      metric1LabelId: "Estimasi Impresi",
      metric2Value: "425K",
      metric2LabelEn: "Unique Reach",
      metric2LabelId: "Jangkauan Unik",
      metric3Value: "425K",
      metric3LabelEn: "Route Touchpoints",
      metric3LabelId: "Titik Temu Rute",
      lockTitleEn: "Want to see complete insight?",
      lockTitleId: "Ingin melihat insight lengkapnya?",
      lockDescEn:
        "Discuss with our team to explore available campaign data, audience insights, and how a similar strategy can work for your brand.",
      lockDescId:
        "Diskusikan dengan tim kami untuk mengeksplorasi data kampanye, insight audiens, dan strategi serupa untuk brand Anda.",
      lockCtaLabelEn: "Request Campaign Insight",
      lockCtaLabelId: "Minta Insight Kampanye",
      lockCtaHref: "/#contact",
      outcomesFootnoteEn:
        "*Metrics shown represent modeled performance estimates. Full campaign reports are shared during consultation.",
      outcomesFootnoteId:
        "*Metrik di atas merupakan estimasi performa kampanye. Laporan lengkap dibagikan saat sesi konsultasi.",
      order: 0,
      isActive: true,
    },
    {
      slug: "erafone-roadshow",
      clientName: "Erafone",
      titleEn: "Erafone",
      titleId: "Erafone",
      descriptionEn:
        "Erafone took its roadshow campaign on a multi-city tour supported by MING Promotion's Mobile LED.",
      descriptionId:
        "Erafone membawa kampanye roadshow-nya dalam tur multi-kota yang didukung Mobile LED MING Promotion.",
      imageUrl: "/assets/media/insight/insight-mobile-led.webp",
      href: "/solutions/the-movement/mobile-led/erafone-roadshow",
      location: "Jabodetabek & Bandung",
      period: "6 Weeks",
      heroTitleEn: "MULTI-CITY TOUR",
      heroTitleId: "TUR MULTI-KOTA",
      heroEmphasisEn: "ON THE MOVE.",
      heroEmphasisId: "TERUS BERGERAK.",
      heroPrimaryCtaLabelEn: "SIMILAR TO THIS? PLAN YOURS",
      heroPrimaryCtaLabelId: "RENCANAKAN KAMPANYE SERUPA",
      heroPrimaryCtaHref: "/#contact",
      heroSecondaryCtaLabelEn: "SEE MORE WORKS",
      heroSecondaryCtaLabelId: "LIHAT KARYA LAINNYA",
      heroSecondaryCtaHref: "/solutions/the-movement/mobile-led#works",
      storyTitleEn: "One clear objective. One visible idea.",
      storyTitleId: "Satu tujuan jelas. Satu ide yang terlihat nyata.",
      storyLeadEn:
        "Connecting retail promos directly with high-footfall shopping corridors and Erafone store clusters across cities.",
      storyLeadId:
        "Menghubungkan promo ritel langsung ke koridor belanja padat pengunjung dan gerai Erafone lintas kota.",
      challengeTitleEn: "DRIVE FOOTFALL TO STORE CLUSTERS.",
      challengeTitleId: "DORONG KUNJUNGAN KE GERAI RITEL.",
      challengeBodyEn:
        "Amplify promotional roadshow awareness around major malls and electronics districts across multiple cities simultaneously.",
      challengeBodyId:
        "Memperkuat awareness roadshow promosi di sekitar mal utama dan pusat elektronik di beberapa kota secara bersamaan.",
      solutionTitleEn: "SYNCHRONIZED MOBILE LED FLEET.",
      solutionTitleId: "ARMADA MOBILE LED TERSINKRONISASI.",
      solutionBodyEn:
        "Deployed high-brightness Mobile LED convoys looping key retail corridors with store-specific call-to-actions.",
      solutionBodyId:
        "Mengoperasikan konvoi Mobile LED beresolusi tinggi yang melintasi koridor ritel utama dengan ajakan berkunjung ke gerai terdekat.",
      executionTitleEn: "Made to be seen.",
      executionTitleId: "Dirancang untuk terlihat.",
      executionDescEn:
        "High-contrast promo visuals paired with targeted mall-perimeter routing.",
      executionDescId:
        "Visual promo kontras tinggi yang dipadukan dengan rute terarah di sekitar pusat perbelanjaan.",
      executionImage1: "/assets/media/insight/insight-mobile-led.webp",
      executionImage2: "/assets/media/milestones/mobile-led.webp",
      executionCaptionEn: "Multi-city roadshow highlights across Jakarta and Bandung",
      executionCaptionId: "Sorotan roadshow multi-kota di Jakarta dan Bandung",
      outcomesTitleEn: "The Impact. In Numbers.",
      outcomesTitleId: "Dampak Kampanye. Dalam Angka.",
      outcomesDescEn:
        "Measurable retail corridor reach and route frequency across 6 weeks.",
      outcomesDescId:
        "Jangkauan koridor ritel terukur dan frekuensi rute selama 6 minggu.",
      metric1Value: "1.85M",
      metric1LabelEn: "Estimated Impressions",
      metric1LabelId: "Estimasi Impresi",
      metric2Value: "610K",
      metric2LabelEn: "Unique Reach",
      metric2LabelId: "Jangkauan Unik",
      metric3Value: "12",
      metric3LabelEn: "Retail Corridors",
      metric3LabelId: "Koridor Ritel",
      lockTitleEn: "Want to see complete insight?",
      lockTitleId: "Ingin melihat insight lengkapnya?",
      lockDescEn:
        "Discuss with our team to explore available campaign data, audience insights, and how a similar strategy can work for your brand.",
      lockDescId:
        "Diskusikan dengan tim kami untuk mengeksplorasi data kampanye, insight audiens, dan strategi serupa untuk brand Anda.",
      lockCtaLabelEn: "Request Campaign Insight",
      lockCtaLabelId: "Minta Insight Kampanye",
      lockCtaHref: "/#contact",
      outcomesFootnoteEn:
        "*Metrics shown represent modeled performance estimates. Full campaign reports are shared during consultation.",
      outcomesFootnoteId:
        "*Metrik di atas merupakan estimasi performa kampanye. Laporan lengkap dibagikan saat sesi konsultasi.",
      order: 1,
      isActive: true,
    },
  ];

  for (const record of seedRecords) {
    const existing = await prisma.solutionProductCaseStudy.findFirst({
      where: {
        productId: mobileLed.id,
        OR: [{ slug: record.slug }, { titleEn: record.titleEn }],
      },
      select: { id: true },
    });

    if (existing) {
      await prisma.solutionProductCaseStudy.update({
        where: { id: existing.id },
        data: record,
      });
      console.log(`Updated Case Study: ${record.slug}`);
    } else {
      await prisma.solutionProductCaseStudy.create({
        data: { ...record, productId: mobileLed.id },
      });
      console.log(`Created Case Study: ${record.slug}`);
    }
  }

  console.log("Case Studies seeding complete.");
}

main()
  .catch((error) => {
    console.error("Failed to seed Case Studies:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
