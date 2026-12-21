import { getFooterConfig } from "@/lib/footer-server";
import { FooterManager } from "@/components/dashboard/footer-manager";

export const dynamic = "force-dynamic";

export default async function FooterDashboardPage() {
  const initialConfig = await getFooterConfig();
  return <FooterManager initialConfig={initialConfig} />;
}
