import { prisma } from "@/lib/db";
import { getContactInquiries, getContactPageConfig } from "@/app/actions/contact";
import { getPublishedSolutionLinks } from "@/lib/solutions";
import { ContactPageManager } from "@/components/dashboard/contact-page-manager";

export const dynamic = "force-dynamic";

export default async function InquiryLeadsDashboardPage() {
  const [config, inquiries, solutions, solutionLinks] = await Promise.all([
    getContactPageConfig(),
    getContactInquiries(),
    prisma.solutionPage.findMany({
      where: { published: true },
      orderBy: [{ order: "asc" }, { badgeText: "asc" }],
      select: { id: true, slug: true, badgeText: true },
    }),
    getPublishedSolutionLinks(),
  ]);

  return (
    <ContactPageManager
      initialConfig={config}
      initialInquiries={JSON.parse(JSON.stringify(inquiries))}
      solutions={solutions}
      solutionLinks={solutionLinks}
      initialMode="leads"
    />
  );
}
