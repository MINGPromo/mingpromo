import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const DEFAULT_MILESTONES = [
  { year: "1999", nameEn: "Neon Box", nameId: "Neon Box", descEn: "Our First Step in Outdoor Visibility", descId: "Langkah Pertama Kami dalam Visibilitas Luar Ruang", imageUrl: "/assets/media/milestones/neonbox new.png", pos: "pos-below", isEndpoint: false },
  { year: "2001", nameEn: "Mall Branding", nameId: "Mall Branding", descEn: "Bringing Brands Into Shopping Destinations", descId: "Menghadirkan Brand ke Berbagai Destinasi Belanja", imageUrl: "/assets/media/milestones/mall-branding.webp", pos: "pos-above", isEndpoint: false },
  { year: "2005", nameEn: "Billboard", nameId: "Billboard", descEn: "Expanding Brand Visibility Across City Roads", descId: "Memperluas Visibilitas Brand di Ruas Jalan Utama Kota", imageUrl: "/assets/media/milestones/billboard.webp", pos: "pos-below", isEndpoint: false },
  { year: "2010", nameEn: "Airport Videotron", nameId: "Airport Videotron", descEn: "Introducing Digital Advertising to Airport Environments", descId: "Menghadirkan Periklanan Digital ke Lingkungan Bandara", imageUrl: "/assets/media/milestones/airport.png", pos: "pos-above", isEndpoint: false },
  { year: "2014", nameEn: "The First LED Banner", nameId: "The First LED Banner", descEn: "Pioneering Suspended Digital Displays in Atriums", descId: "Mempelopori Layar Digital Gantung di Atrium", imageUrl: "/assets/media/milestones/the-first-led-banner.webp", pos: "pos-below", isEndpoint: false },
  { year: "2017", nameEn: "Mobile LED", nameId: "Mobile LED", descEn: "Taking Campaigns Directly to Audience Routes", descId: "Membawa Kampanye Langsung ke Rute Audiens", imageUrl: "/assets/media/milestones/mobile-led.webp", pos: "pos-above", isEndpoint: false },
  { year: "2020", nameEn: "Mobile Showcase", nameId: "Mobile Showcase", descEn: "Creating Moving Display Environments", descId: "Menciptakan Ruang Display Bergerak Interaktif", imageUrl: "/assets/media/milestones/mobile-showcase.webp", pos: "pos-below", isEndpoint: false },
  { year: "2022", nameEn: "Mobile Stage", nameId: "Mobile Stage", descEn: "Instant Event Capabilities Wherever Audiences Gather", descId: "Kapabilitas Panggung Instan di Titik Kumpul Audiens", imageUrl: "/assets/media/milestones/mobile-stage.webp", pos: "pos-above", isEndpoint: false },
  { year: "2025", nameEn: "Mobile Transformer", nameId: "Mobile Transformer", descEn: "Transforming Spaces into Brand Experiences", descId: "Mengubah Ruang Terbuka Menjadi Pengalaman Brand", imageUrl: "/assets/media/milestones/mobile-transformers.webp", pos: "pos-below", isEndpoint: false },
  { year: "2026", nameEn: "The Next Chapter", nameId: "Babak Berikutnya", descEn: "Continuing to Expand What's Possible in OOH Advertising", descId: "Terus Memperluas Batas Kemungkinan dalam Periklanan OOH", imageUrl: "/assets/media/milestones/mobile-transformers.webp", pos: "pos-above", isEndpoint: true },
];

const DEFAULT_QUESTIONS = [
  {
    titleEn: "What is happening in your business?",
    titleId: "Apa yang sedang terjadi di bisnis Anda?",
    subEn: "Choose the situation closest to your campaign.",
    subId: "Pilih situasi yang paling mendekati kampanye Anda.",
    options: [
      { val: "launch", labelEn: "Launching a new product or service", labelId: "Peluncuran produk atau layanan baru", subEn: "I need people to notice something new quickly.", subId: "Saya ingin orang segera menyadari produk baru ini." },
      { val: "awareness", labelEn: "Building brand awareness", labelId: "Membangun brand awareness", subEn: "I want stronger visibility and repeated presence.", subId: "Saya butuh visibilitas kuat dan kehadiran berulang." },
      { val: "event", labelEn: "Promoting an event or moment", labelId: "Promosi event atau momentum khusus", subEn: "I need attention around a date, venue, or community moment.", subId: "Saya butuh atensi intensif seputar tanggal, venue, atau momen komunitas." },
      { val: "traffic", labelEn: "Driving people to a location", labelId: "Mengarahkan kunjungan ke lokasi", subEn: "I want to support store, mall, venue, or area visitation.", subId: "Saya ingin meningkatkan kunjungan ke toko, mall, atau lokasi tertentu." },
    ],
  },
  {
    titleEn: "What is your primary campaign objective?",
    titleId: "Apa tujuan utama kampanye Anda?",
    subEn: "Select the metric that matters most.",
    subId: "Pilih dampak yang paling Anda prioritaskan.",
    options: [
      { val: "reach", labelEn: "Maximum city-wide reach", labelId: "Jangkauan massal seluruh kota", subEn: "Broadest possible exposure along main commute lines.", subId: "Eksposur seluas mungkin di sepanjang jalur arteri kota." },
      { val: "engagement", labelEn: "High-dwell engagement", labelId: "Interaksi dan retensi tinggi", subEn: "Capturing consumers during leisure or shopping moments.", subId: "Menjangkau konsumen saat sedang santai atau berbelanja." },
      { val: "activation", labelEn: "Direct experiential activation", labelId: "Aktivasi pengalaman langsung", subEn: "Sampling, product trial, or interactive consumer touchpoints.", subId: "Uji coba produk, sampling, atau interaksi tatap muka." },
      { val: "prestige", labelEn: "Iconic brand prestige", labelId: "Prestise dan citra brand ikonik", subEn: "Unmissable landmark visual dominance.", subId: "Dominasi visual di lokasi ikonik perkotaan." },
    ],
  },
  {
    titleEn: "Where does your audience spend their time?",
    titleId: "Di mana audiens Anda beraktivitas?",
    subEn: "Pick their primary touchpoint.",
    subId: "Tentukan lingkungan utama mereka.",
    options: [
      { val: "mall", labelEn: "Premier shopping malls & lifestyle hubs", labelId: "Mall prestisius & pusat lifestyle", subEn: "High-intent consumers ready to browse and buy.", subId: "Konsumen siap belanja dengan daya beli tinggi." },
      { val: "roadside", labelEn: "Major arterial roads & toll corridors", labelId: "Jalan protokol & jalur tol arteri", subEn: "Daily commuters, drivers, and transit travelers.", subId: "Penglaju harian, pengendara, dan pengguna transportasi." },
      { val: "mobile", labelEn: "Scattered urban zones & event clusters", labelId: "Zona urban tersebar & klaster acara", subEn: "Dynamic audiences requiring mobile coverage.", subId: "Audiens dinamis yang membutuhkan kehadiran fleksibel." },
      { val: "transit", labelEn: "Transit stations & commuter hubs", labelId: "Stasiun transit & simpul komuter", subEn: "High-volume pedestrians on daily routines.", subId: "Arus pejalan kaki masif dalam perjalanan harian." },
    ],
  },
  {
    titleEn: "What execution format fits best?",
    titleId: "Format eksekusi apa yang paling sesuai?",
    subEn: "Choose your creative presentation.",
    subId: "Pilih cara penyampaian pesan kreatif Anda.",
    options: [
      { val: "dooh", labelEn: "Full-motion digital screens (DOOH)", labelId: "Layar digital animasi penuh (DOOH)", subEn: "Dynamic video content and daypart scheduling.", subId: "Konten video dinamis dengan rotasi terjadwal." },
      { val: "static", labelEn: "Continuous static dominance", labelId: "Dominasi statis eksklusif", subEn: "100% Share of Voice without rotating slots.", subId: "Kepemilikan slot tayang penuh 100% tanpa bergantian." },
      { val: "mobile_exp", labelEn: "Mobile LED & roving display", labelId: "Armada Mobile LED & display keliling", subEn: "Route-targeted roaming visibility.", subId: "Visibilitas berpindah dengan rute khusus target Anda." },
      { val: "activation_full", labelEn: "Experiential pop-up & stage", labelId: "Pop-up aktivasi interaktif & panggung", subEn: "Transforming spaces into immersive brand hubs.", subId: "Mengubah area publik menjadi ruang interaksi brand." },
    ],
  },
];

async function main() {
  const milestoneCount = await prisma.landingMilestone.count();
  if (milestoneCount === 0) {
    for (let i = 0; i < DEFAULT_MILESTONES.length; i += 1) {
      await prisma.landingMilestone.create({
        data: { ...DEFAULT_MILESTONES[i], order: i },
      });
    }
  }

  const quizCount = await prisma.landingQuizQuestion.count();
  if (quizCount === 0) {
    for (let i = 0; i < DEFAULT_QUESTIONS.length; i += 1) {
      const q = DEFAULT_QUESTIONS[i];
      const createdQ = await prisma.landingQuizQuestion.create({
        data: {
          titleEn: q.titleEn,
          titleId: q.titleId,
          subEn: q.subEn,
          subId: q.subId,
          order: i,
        },
      });
      for (let j = 0; j < q.options.length; j += 1) {
        await prisma.landingQuizOption.create({
          data: {
            questionId: createdQ.id,
            ...q.options[j],
            order: j,
          },
        });
      }
    }
  }

  await prisma.landingContactCta.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      titleEn: "Your city,",
      titleId: "Kota Anda,",
      emphasisEn: "our stage.",
      emphasisId: "panggung kami.",
      descEn: "Tell us about your brand and campaign goals – our team will put together the best mix of OOH, DOOH, and mobile ads to reach them.",
      descId: "Ceritakan tujuan brand dan kampanye Anda – tim kami akan menyusun kombinasi OOH, DOOH, dan iklan bergerak terbaik untuk menjangkaunya.",
      buttonLabelEn: "Request a Proposal >",
      buttonLabelId: "Minta Proposal >",
      buttonHref: "#solution-finder",
    },
  });

  const defaultHeaders = [
    {
      id: "layers",
      eyebrowEn: "",
      eyebrowId: "",
      titleEn: "Five Connection Layers",
      titleId: "Lima Lapisan Koneksi",
      subtitleEn: "Different Spaces. Different Possibilities.",
      subtitleId: "Ruang Berbeda. Peluang Berbeda.",
      descEn:
        "Advertising can take many forms. Here's how we bring it into the places people go, the journeys they take, and the moments they share.",
      descId:
        "Periklanan hadir dalam berbagai bentuk. Begini cara kami menghadirkan pesan brand ke ruang yang dikunjungi, perjalanan yang ditempuh, dan momen yang dibagikan konsumen.",
    },
    {
      id: "milestones",
      eyebrowEn: "Our Journey",
      eyebrowId: "Perjalanan Kami",
      titleEn: "MILESTONES",
      titleId: "MILESTONES",
      subtitleEn: "",
      subtitleId: "",
      descEn:
        "From our first outdoor advertising formats to mobile media and experiential solutions, explore how MING Promotion's products have evolved to create new ways for brands to connect with audiences.",
      descId:
        "Dari format iklan luar ruang pertama kami hingga media bergerak dan solusi eksperiensial, jelajahi bagaimana produk MING Promotion berevolusi menciptakan cara baru bagi brand untuk terhubung dengan audiens.",
    },
    {
      id: "quiz",
      eyebrowEn: "HOW IT WORKS",
      eyebrowId: "CARA KERJA",
      titleEn: "Find Your Best OOH Mix",
      titleId: "Temukan Kombinasi OOH Terbaik Anda",
      subtitleEn: "Answer four campaign questions.",
      subtitleId: "Jawab empat pertanyaan kampanye.",
      descEn:
        "Not sure which media fits your campaign? Answer 4 quick questions below to get a tailored OOH recommendation.",
      descId:
        "Belum yakin media mana yang paling cocok? Jawab 4 pertanyaan singkat di bawah ini untuk rekomendasi OOH yang tepat.",
    },
  ];

  for (const h of defaultHeaders) {
    await prisma.landingSectionHeader.upsert({
      where: { id: h.id },
      update: {},
      create: h,
    });
  }

  console.log("Landing sections seeded successfully.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
