export interface LandingSectionHeaderData {
  id: string;
  eyebrowEn: string;
  eyebrowId: string;
  titleEn: string;
  titleId: string;
  subtitleEn: string;
  subtitleId: string;
  descEn: string;
  descId: string;
  eyebrowFontId?: string | null;
  titleFontId?: string | null;
  subtitleFontId?: string | null;
  descFontId?: string | null;
}

export const defaultLandingSectionHeaders: Record<"layers" | "milestones" | "quiz" | "testimonials", LandingSectionHeaderData> = {
  layers: {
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
  milestones: {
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
  quiz: {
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
  testimonials: {
    id: "testimonials",
    eyebrowEn: "",
    eyebrowId: "",
    titleEn: "Testimonials",
    titleId: "Testimoni Klien",
    subtitleEn: "",
    subtitleId: "",
    descEn: "",
    descId: "",
    titleFontId: "2xl",
  },
};
