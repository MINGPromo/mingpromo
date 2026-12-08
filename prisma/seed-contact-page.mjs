import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const DEFAULT_STEPS = [
  {
    num: "01",
    titleEn: "Tell us your objective",
    titleId: "Ceritakan tujuan Anda",
    descEn: "Awareness, launch, engagement or something else, start with your goal.",
    descId: "Awareness, peluncuran, engagement, atau lainnya—mulai dari tujuan utama Anda.",
  },
  {
    num: "02",
    titleEn: "Explore the possibilities",
    titleId: "Jelajahi peluang media",
    descEn: "We'll help identify suitable MING solutions and locations.",
    descId: "Kami bantu mengidentifikasi solusi dan titik lokasi MING yang paling sesuai.",
  },
  {
    num: "03",
    titleEn: "Build your campaign",
    titleId: "Bangun kampanye Anda",
    descEn: "Continue the conversation with our team and shape the right plan.",
    descId: "Lanjutkan diskusi dengan tim kami dan susun rencana eksekusi terbaik.",
  },
];

const DEFAULT_HIGHLIGHTS = [
  {
    titleEn: "One conversation. More possibilities.",
    titleId: "Satu percakapan. Lebih banyak peluang.",
    descEn: "Find the right solution for your brand and campaign.",
    descId: "Temukan solusi media paling tepat untuk brand dan kampanye Anda.",
  },
  {
    titleEn: "Nationwide OOH & DOOH coverage.",
    titleId: "Jangkauan OOH & DOOH nasional.",
    descEn: "Connect roadside, indoor malls, and mobile media in one plan.",
    descId: "Padukan media tepi jalan, mal premium, dan armada bergerak dalam satu rencana.",
  },
  {
    titleEn: "Tailored strategy from brief to launch.",
    titleId: "Strategi terarah dari brief hingga tayang.",
    descEn: "Our media planners help optimize routes, spots, and budget.",
    descId: "Perencana media kami membantu mengoptimalkan rute, titik, dan anggaran.",
  },
];

async function main() {
  await prisma.contactPageConfig.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      heroTitleEn: "Big ideas start",
      heroTitleId: "Ide besar dimulai",
      heroEmphasisEn: "with a Hello.",
      heroEmphasisId: "dari Sapaan.",
      heroDescriptionEn:
        "Planning an OOH, DOOH or brand experience campaign? Tell us what you have in mind. We'll help you find a place to start.",
      heroDescriptionId:
        "Merencanakan kampanye OOH, DOOH, atau brand experience? Ceritakan rencana Anda. Kami bantu menemukan titik awalnya.",
      heroImage: "/assets/media/eco-the-roadside.webp",
      heroCtaLabelEn: "Tell Us About Your Campaign",
      heroCtaLabelId: "Ceritakan Kampanye Anda",
      connectEyebrowEn: "LET'S CONNECT",
      connectEyebrowId: "MARI TERHUBUNG",
      connectTitleEn: "Let's make something",
      connectTitleId: "Mari wujudkan sesuatu",
      connectEmphasisEn: "happen.",
      connectEmphasisId: "bersama.",
      connectDescEn:
        "Whether you already have a campaign brief or are still exploring possibilities, we'd love to hear from you. Share a few details and our team can take it from there.",
      connectDescId:
        "Baik Anda sudah memiliki brief kampanye maupun masih mengeksplorasi peluang, kami siap mendengarkan. Bagikan beberapa detail dan tim kami akan menindaklanjutinya.",
      stepsJson: JSON.stringify(DEFAULT_STEPS),
      formTitleEn: "Start a conversation.",
      formTitleId: "Mulai percakapan.",
      areaOptions: "JAKARTA, BANDUNG, SURABAYA, MEDAN, BALI, NATIONWIDE",
      submitLabelEn: "Send My Inquiry",
      submitLabelId: "Kirim Pertanyaan Saya",
      highlightsJson: JSON.stringify(DEFAULT_HIGHLIGHTS),
      seoTitleEn: "Contact Us | MING Media Promotion",
      seoTitleId: "Hubungi Kami | MING Media Promotion",
      seoDescriptionEn:
        "Connect with MING Media Promotion to plan your OOH, DOOH, Mobile LED, and experiential campaigns across Indonesia.",
      seoDescriptionId:
        "Hubungi MING Media Promotion untuk merencanakan kampanye OOH, DOOH, Mobile LED, dan eksperiensial di seluruh Indonesia.",
    },
  });

  console.log("ContactPageConfig seeded successfully.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
