import { getOurClientPageConfig } from "@/app/actions/our-client";
import { OurClientManager } from "@/components/dashboard/our-client-manager";

export const dynamic = "force-dynamic";

export default async function DashboardOurClientPage() {
  const initialConfig = await getOurClientPageConfig();
  return <OurClientManager initialConfig={initialConfig} />;
}
