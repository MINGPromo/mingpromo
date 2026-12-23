import { listRedirectRules } from "@/lib/redirects-server";
import { RedirectsManager } from "@/components/dashboard/redirects-manager";

export const dynamic = "force-dynamic";

export default async function RedirectsDashboardPage() {
  const initialRules = await listRedirectRules();
  return <RedirectsManager initialRules={initialRules} />;
}
