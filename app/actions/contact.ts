"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireDashboardUser } from "@/lib/dashboard-auth";
import {
  contactPageDefaults,
  type ContactPageConfigInput,
} from "@/lib/contact-defaults";

export async function getContactPageConfig(): Promise<ContactPageConfigInput> {
  const row = await prisma.contactPageConfig.findUnique({ where: { id: "default" } });
  if (!row) return contactPageDefaults;
  return JSON.parse(JSON.stringify(row)) as ContactPageConfigInput;
}

export async function updateContactPageConfig(input: ContactPageConfigInput) {
  await requireDashboardUser();

  const data = {
    heroTitleEn: input.heroTitleEn.trim() || "Big ideas start",
    heroTitleId: input.heroTitleId.trim() || "Ide besar dimulai",
    heroEmphasisEn: input.heroEmphasisEn.trim() || "with a Hello.",
    heroEmphasisId: input.heroEmphasisId.trim() || "dari Sapaan.",
    heroDescriptionEn: input.heroDescriptionEn.trim(),
    heroDescriptionId: input.heroDescriptionId.trim(),
    heroImage: input.heroImage.trim() || "/assets/media/eco-the-roadside.webp",
    heroCtaLabelEn: input.heroCtaLabelEn.trim() || "Tell Us About Your Campaign",
    heroCtaLabelId: input.heroCtaLabelId.trim() || "Ceritakan Kampanye Anda",
    connectEyebrowEn: input.connectEyebrowEn.trim() || "LET'S CONNECT",
    connectEyebrowId: input.connectEyebrowId.trim() || "MARI TERHUBUNG",
    connectTitleEn: input.connectTitleEn.trim() || "Let's make something",
    connectTitleId: input.connectTitleId.trim() || "Mari wujudkan sesuatu",
    connectEmphasisEn: input.connectEmphasisEn.trim() || "happen.",
    connectEmphasisId: input.connectEmphasisId.trim() || "bersama.",
    connectDescEn: input.connectDescEn.trim(),
    connectDescId: input.connectDescId.trim(),
    stepsJson: input.stepsJson || "[]",
    formTitleEn: input.formTitleEn.trim() || "Start a conversation.",
    formTitleId: input.formTitleId.trim() || "Mulai percakapan.",
    areaOptions: input.areaOptions.trim() || "JAKARTA, BANDUNG, SURABAYA, MEDAN, BALI, NATIONWIDE",
    submitLabelEn: input.submitLabelEn.trim() || "Send My Inquiry",
    submitLabelId: input.submitLabelId.trim() || "Kirim Pertanyaan Saya",
    highlightsJson: input.highlightsJson || "[]",
    seoTitleEn: input.seoTitleEn.trim(),
    seoTitleId: input.seoTitleId.trim(),
    seoDescriptionEn: input.seoDescriptionEn.trim(),
    seoDescriptionId: input.seoDescriptionId.trim(),
  };

  await prisma.contactPageConfig.upsert({
    where: { id: "default" },
    update: data,
    create: { id: "default", ...data },
  });

  revalidatePath("/contact");
  revalidatePath("/dashboard/contact");
  revalidatePath("/dashboard/leads");
  return { success: true as const };
}

export async function submitContactInquiry(payload: {
  email: string;
  name: string;
  whatsapp: string;
  company: string;
  interests: string[];
  preferredArea: string;
  campaignNeeds: string;
}) {
  const email = payload.email.trim();
  const name = payload.name.trim();
  const whatsapp = payload.whatsapp.trim();
  const company = payload.company.trim();
  const campaignNeeds = payload.campaignNeeds.trim();

  if (!email || !name || !whatsapp || !company || !campaignNeeds) {
    return {
      success: false as const,
      error: "Please fill in all required fields.",
    };
  }

  await prisma.contactInquiry.create({
    data: {
      email,
      name,
      whatsapp,
      company,
      interests: payload.interests.filter(Boolean).join(", ") || "General",
      preferredArea: payload.preferredArea.trim() || "JAKARTA",
      campaignNeeds,
      status: "NEW",
    },
  });

  revalidatePath("/dashboard/contact");
  revalidatePath("/dashboard/leads");
  return { success: true as const };
}

export async function submitQuizLead(payload: {
  contact: string;
  recommendedSolution: string;
  recommendedFormat: string;
  answersSummary: string;
}) {
  const contact = payload.contact.trim();
  if (!contact || contact.length < 4) {
    return {
      success: false as const,
      error: "Please enter a valid phone/WhatsApp number or email.",
    };
  }

  const isEmail = contact.includes("@");

  await prisma.contactInquiry.create({
    data: {
      email: isEmail ? contact : "-",
      name: "OOH Mix Finder Lead",
      whatsapp: isEmail ? "-" : contact,
      company: "Landing Page Quiz",
      interests: payload.recommendedSolution.trim() || "General",
      preferredArea: "-",
      campaignNeeds: [
        `Recommendation: ${payload.recommendedSolution}`,
        payload.recommendedFormat ? `Format: ${payload.recommendedFormat}` : "",
        payload.answersSummary ? `\n${payload.answersSummary}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
      status: "NEW",
    },
  });

  revalidatePath("/dashboard/contact");
  revalidatePath("/dashboard/leads");
  return { success: true as const };
}

export async function submitNewsletterLead(payload: { email: string; sourcePath?: string }) {
  const email = payload.email.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return {
      success: false as const,
      error: "Please enter a valid email address.",
    };
  }

  await prisma.contactInquiry.create({
    data: {
      email,
      name: "Newsletter Subscriber",
      whatsapp: "-",
      company: "Footer Newsletter",
      interests: "Newsletter & Updates",
      preferredArea: "-",
      campaignNeeds: payload.sourcePath
        ? `Subscribed via footer newsletter (${payload.sourcePath})`
        : "Subscribed via footer newsletter",
      status: "NEW",
    },
  });

  revalidatePath("/dashboard/leads");
  revalidatePath("/dashboard/contact");
  return { success: true as const };
}

export async function getContactInquiries() {
  await requireDashboardUser();
  return prisma.contactInquiry.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export async function updateContactInquiryStatus(
  id: string,
  status: "NEW" | "CONTACTED" | "ARCHIVED"
) {
  await requireDashboardUser();
  await prisma.contactInquiry.update({
    where: { id },
    data: { status },
  });
  revalidatePath("/dashboard/contact");
  revalidatePath("/dashboard/leads");
  return { success: true as const };
}

export async function deleteContactInquiry(id: string) {
  await requireDashboardUser();
  await prisma.contactInquiry.delete({ where: { id } });
  revalidatePath("/dashboard/contact");
  revalidatePath("/dashboard/leads");
  return { success: true as const };
}
